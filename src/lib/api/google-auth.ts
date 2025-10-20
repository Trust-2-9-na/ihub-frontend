import { signIn, signOut, getSession } from "next-auth/react";

export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  image?: string;
  role?: string;
  adminType?: string;
}

export interface GoogleAuthResponse {
  success: boolean;
  user?: GoogleUser;
  token?: string;
  refreshToken?: string;
  expiresAt?: number;
  message?: string;
}

export const googleSignIn = async (): Promise<GoogleAuthResponse> => {
  try {
    const result = await signIn("google", {
      redirect: false,
      callbackUrl: "/dashboard",
    });

    if (result?.error) {
      return {
        success: false,
        message: result.error,
      };
    }

    if (result?.ok) {
      const session = await getSession();
      if (session?.user) {
        return {
          success: true,
          user: {
            id: session.user.id || "",
            email: session.user.email || "",
            name: session.user.name || "",
            image: session.user.image,
            role: session.user.role,
            adminType: session.user.adminType,
          },
          token: session.accessToken as string,
        };
      }
    }

    return {
      success: false,
      message: "Failed to sign in with Google",
    };
  } catch (error) {
    console.error("Google sign-in error:", error);
    return {
      success: false,
      message: "An error occurred during Google sign-in",
    };
  }
};

export const googleSignOut = async (): Promise<void> => {
  try {
    await signOut({
      redirect: false,
    });
  } catch (error) {
    console.error("Google sign-out error:", error);
  }
};

export const checkGoogleSession = async (): Promise<GoogleUser | null> => {
  try {
    const session = await getSession();
    
    if (session?.user) {
      return {
        id: session.user.id || "",
        email: session.user.email || "",
        name: session.user.name || "",
        image: session.user.image,
        role: session.user.role,
      };
    }
    
    return null;
  } catch (error) {
    console.error("Error checking Google session:", error);
    return null;
  }
};

export const createOrUpdateGoogleUser = async (
  googleUser: Omit<GoogleUser, 'id' | 'role'>
): Promise<GoogleAuthResponse> => {
  try {
    const response = await fetch("/api/auth/google-user", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(googleUser),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Failed to create/update Google user",
      };
    }

    return {
      success: true,
      user: data.user,
      token: data.token,
    };
  } catch (error) {
    console.error("Error creating/updating Google user:", error);
    return {
      success: false,
      message: "Network error occurred",
    };
  }
};
