import type { NextApiRequest, NextApiResponse } from "next";

interface GoogleAuthRequest {
  id_token: string;
  role?: "student" | "mentor" | "supervisor"; // Optional, default to student
}

interface User {
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  image?: string;
}

interface ApiResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    const { id_token, role } = req.body as GoogleAuthRequest;

    if (!id_token) {
      return res.status(400).json({ success: false, message: "Missing Google ID token" });
    }

    const userRole = role || "student";
    const backendBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!backendBaseUrl) {
      console.error("NEXT_PUBLIC_API_BASE_URL is not defined");
      return res.status(500).json({ success: false, message: "Backend URL not configured" });
    }

    // Correct Go backend endpoint: /signup/{role}/google
    const backendUrl = `${backendBaseUrl}/signup/${userRole}/google`;

    // Send ID token to Go backend
    const backendRes = await fetch(backendUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_token }),
    });

    const data = await backendRes.json();

    if (!backendRes.ok) {
      return res.status(backendRes.status).json({
        success: false,
        message: data?.message || "Google authentication failed",
      });
    }

    // Be resilient to varying backend shapes
    const token = data?.token || data?.jwt || data?.accessToken || data?.data?.token;
    const rawUser = data?.user || data?.data?.user || data?.profile || data;
    const user = rawUser
      ? {
          id: rawUser.user_id?.toString() || rawUser.id || rawUser.sub || '',
          user_id: typeof rawUser.user_id === 'number' ? rawUser.user_id : parseInt(rawUser.user_id || rawUser.id || '0') || undefined,
          username: rawUser.username || `${rawUser.first_name || rawUser.given_name || rawUser.givenName || rawUser.name?.split(' ')?.[0] || ''} ${rawUser.last_name || rawUser.family_name || rawUser.familyName || rawUser.name?.split(' ')?.slice(1)?.join(' ') || ''}`.trim() || rawUser.email?.split('@')[0] || 'user',
          first_name: rawUser.first_name || rawUser.given_name || rawUser.givenName || rawUser.name?.split(' ')?.[0] || '',
          last_name: rawUser.last_name || rawUser.family_name || rawUser.familyName || rawUser.name?.split(' ')?.slice(1)?.join(' ') || '',
          email: rawUser.email,
          role: rawUser.role || userRole,
          image: rawUser.image || rawUser.picture,
          google_id: rawUser.google_id || rawUser.googleId,
        }
      : undefined;

    return res.status(200).json({
      success: true,
      message: data?.message || "Google login successful",
      user,
      token,
      session_id: data?.session_id || data?.data?.session_id,
    });
  } catch (error: unknown) {
    console.error("Google auth API error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}
