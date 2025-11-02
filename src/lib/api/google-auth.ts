import type { CredentialResponse } from "@react-oauth/google";

export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  image?: string;
  role?: "student" | "mentor" | "supervisor";
  adminType?: string;
}

export interface GoogleAuthResponse {
  success: boolean;
  message: string;
  user?: GoogleUser;
  token?: string;
  refreshToken?: string;
  expiresAt?: number;
}

/**
 * Handles the Google sign-in token and sends it to the Go backend.
 */
export const googleSignIn = async (
  response: CredentialResponse,
  role: "student" | "mentor" | "supervisor" = "student"
): Promise<GoogleAuthResponse> => {
  try {
    if (!response?.credential) {
      throw new Error("Missing Google credential token");
    }

    // Route through our Next.js API to unify backend differences and avoid CORS
    const res = await fetch("/api/auth/google-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_token: response.credential, role }),
    });

    let data: any = null;
    try {
      data = await res.json();
    } catch (_) {
      // ignore JSON parse error; will fall back to generic message
    }

    if (!res.ok) {
      const serverMessage = data?.message || data?.error;
      const details = serverMessage ? ` (${serverMessage})` : "";
      throw new Error(`Google signup/login failed${details}`);
    }

    // Normalize possible shapes
    const token = data?.token || data?.jwt || data?.accessToken || data?.data?.token;
    const sessionId = data?.session_id || data?.data?.session_id;
    const rawUser = data?.user || data?.data?.user || data?.profile || data;
    let user = rawUser
      ? {
          id: rawUser.id || rawUser.user_id || rawUser.sub,
          email: rawUser.email,
          name: rawUser.name || [rawUser.first_name, rawUser.last_name].filter(Boolean).join(' '),
          image: rawUser.image || rawUser.picture,
          role: rawUser.role,
          adminType: rawUser.adminType,
        }
      : undefined;

    // Fallback: derive from Google credential if backend didn't return user/token
    if ((!token || !user) && response?.credential) {
      try {
        const payloadJson = atob(response.credential.split('.')[1] || '');
        const payload = JSON.parse(payloadJson);
        user = user || {
          id: payload.sub,
          email: payload.email,
          name: payload.name || [payload.given_name, payload.family_name].filter(Boolean).join(' '),
          image: payload.picture,
          role: role,
        };
      } catch (_) {
        // ignore decode errors; we just won't have fallback user
      }
    }

    return {
      success: true,
      message: data?.message || "Google login successful",
      user,
      token: token || response.credential, // last-resort token to keep session
      refreshToken: data?.refreshToken,
      expiresAt: data?.expiresAt || Date.now() + 3600 * 1000,
      // @ts-expect-error extend at call site: we propagate sessionId via tokenData
      sessionId,
    };
  } catch (error) {
    console.error("❌ Google sign-in error:", error);
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "An unknown error occurred during Google sign-in",
    };
  }
};
