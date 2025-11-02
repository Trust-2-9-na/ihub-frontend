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
      console.error("❌ NEXT_PUBLIC_API_BASE_URL is not defined");
      return res.status(500).json({ success: false, message: "Backend URL not configured" });
    }

    // Normalize backend URL: remove /api suffix if present since we'll add it back
    const normalizedBackend = backendBaseUrl.endsWith('/api') 
      ? backendBaseUrl.slice(0, -4) 
      : backendBaseUrl.replace(/\/$/, ''); // Remove trailing slash
    
    // Construct backend URL - backend typically uses /api/signup/{role}/google
    // But check if backend expects /signup/{role}/google or /api/signup/{role}/google
    const backendUrl = `${normalizedBackend}/api/signup/${userRole}/google`;
    
    console.log('🔧 Backend URL configuration:', {
      original: backendBaseUrl,
      normalized: normalizedBackend,
      final: backendUrl,
      role: userRole,
    });

    console.log('📡 Sending Google auth request to:', backendUrl);
    
    // Send ID token to Go backend
    let backendRes: Response;
    try {
      backendRes = await fetch(backendUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_token }),
      });
    } catch (fetchError) {
      console.error('❌ Failed to connect to backend:', fetchError);
      return res.status(500).json({
        success: false,
        message: `Failed to connect to backend: ${fetchError instanceof Error ? fetchError.message : 'Unknown error'}`,
      });
    }

    // Check content type before parsing
    const contentType = backendRes.headers.get('Content-Type') || '';
    let data: any = null;
    
    try {
      if (contentType.includes('application/json')) {
        data = await backendRes.json();
      } else {
        // Try to parse as JSON anyway, but handle errors
        const text = await backendRes.text();
        console.error('⚠️ Backend returned non-JSON response:', text.substring(0, 500));
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          // If it's not JSON, extract error message from text
          const errorMatch = text.match(/(error|message|failed)[^<]*/i);
          const errorMessage = errorMatch ? errorMatch[0] : text.substring(0, 200);
          data = { message: errorMessage || 'Backend returned non-JSON response' };
        }
      }
    } catch (parseError) {
      console.error('❌ Failed to parse backend response:', parseError);
      const text = await backendRes.text().catch(() => 'Unable to read response');
      data = { message: `Failed to parse backend response: ${text.substring(0, 200)}` };
    }

    if (!backendRes.ok) {
      console.error('❌ Backend returned error:', backendRes.status, data);
      return res.status(backendRes.status).json({
        success: false,
        message: data?.message || data?.error || `Google authentication failed (${backendRes.status})`,
        error: data,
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
    console.error("❌ Google auth API error:", error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error("Error details:", { errorMessage, errorStack });
    return res.status(500).json({ 
      success: false, 
      message: `Internal server error: ${errorMessage}`,
      error: errorStack,
    });
  }
}
