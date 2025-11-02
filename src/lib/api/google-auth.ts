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
    let res: Response;
    try {
      res = await fetch("/api/auth/google-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_token: response.credential, role }),
      });
    } catch (fetchError) {
      console.error("❌ Failed to reach Google auth API:", fetchError);
      throw new Error(`Network error: ${fetchError instanceof Error ? fetchError.message : 'Failed to connect to server'}`);
    }

    let data: any = null;
    const contentType = res.headers.get('Content-Type') || '';
    
    try {
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        // Try to parse anyway
        const text = await res.text();
        console.error('⚠️ API returned non-JSON response:', text.substring(0, 500));
        try {
          data = JSON.parse(text);
        } catch (_) {
          // If not JSON, create error object from text
          const errorMatch = text.match(/(error|message|failed)[^<]*/i);
          data = { 
            message: errorMatch ? errorMatch[0] : text.substring(0, 200),
            error: text.substring(0, 500),
          };
        }
      }
    } catch (parseError) {
      console.error("❌ Failed to parse API response:", parseError);
      // Try to get text response as fallback
      try {
        const text = await res.text();
        data = { 
          message: `Invalid response format: ${text.substring(0, 200)}`,
          error: text.substring(0, 500),
        };
      } catch (_) {
        data = { 
          message: "Failed to parse server response",
          error: parseError instanceof Error ? parseError.message : 'Unknown parse error',
        };
      }
    }

    if (!res.ok) {
      const serverMessage = data?.message || data?.error || `HTTP ${res.status}`;
      const details = serverMessage ? ` (${serverMessage})` : ` (HTTP ${res.status})`;
      console.error("❌ Google auth failed:", {
        status: res.status,
        statusText: res.statusText,
        data,
      });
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
