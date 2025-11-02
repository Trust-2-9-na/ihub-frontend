/**
 * Token Refresh API Utilities
 * Handles automatic token refresh and validation
 */

import { TokenRefreshResponse } from '../utils/tokenStorage';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';

export interface RefreshTokenRequest {
  refreshToken: string;
  userId: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  data?: {
    token: string;
    refreshToken?: string;
    expiresAt: number;
    user: {
      id: string;
      username: string;
      email: string;
      role: "student" | "mentor" | "supervisor" | "admin";
      image?: string;
      googleId?: string;
    };
  };
  message?: string;
}

/**
 * Refresh authentication token
 */
export async function refreshToken(refreshToken: string, userId: string): Promise<RefreshTokenResponse> {
  try {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refreshToken,
        userId
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || 'Token refresh failed'
      };
    }

    return {
      success: true,
      data: data.data
    };
  } catch (error) {
    console.error('Token refresh error:', error);
    return {
      success: false,
      message: 'Network error during token refresh'
    };
  }
}

/**
 * Validate current token with backend
 */
export async function validateToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/auth/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });

    return response.ok;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
}

/**
 * Logout and invalidate tokens
 */
export async function logoutUser(token: string, refreshToken?: string): Promise<boolean> {
  try {
    // Validate BASE_URL before making the request
    if (!BASE_URL) {
      console.error('API base URL is not configured');
      return false;
    }

    const response = await fetch(`${BASE_URL}/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        refreshToken
      }),
      // Include backend HttpOnly session_id cookie
      credentials: 'include',
    });


    return response.ok;
  } catch (error) {
    return false;
  }
}
