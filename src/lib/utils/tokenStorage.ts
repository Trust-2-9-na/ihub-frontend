/**
 * Secure Token Storage Utility
 * Handles secure storage and retrieval of authentication tokens
 */

export interface TokenData {
  token: string;
  refreshToken?: string;
  expiresAt: number; // Unix timestamp
  user: {
    id: string;
    username: string;
    email: string;
    role: "student" | "mentor" | "supervisor" | "admin" | "opsadmin" | "systemadmin"; // Allow backend roles
    adminType?: "SystemAdmin" | "OpsAdmin"; // Add adminType for admin users
    image?: string;
    googleId?: string;
  };
  sessionId?: string; // backend session UUID (per login session)
}

export interface TokenRefreshResponse {
  success: boolean;
  token?: string;
  refreshToken?: string;
  expiresAt?: number;
  user?: TokenData['user'];
  message?: string;
}

class TokenStorage {
  private readonly TOKEN_KEY = 'token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_KEY = 'user';
  private readonly EXPIRES_AT_KEY = 'token_expires_at';
  private readonly SESSION_ID_KEY = 'session_id_tab'; // stored per-tab in sessionStorage
  private readonly TOKEN_TAB_KEY = 'token_tab';
  private readonly USER_TAB_KEY = 'user_tab';
  
  // Token refresh buffer time (5 minutes before actual expiration)
  private readonly REFRESH_BUFFER = 5 * 60 * 1000; // 5 minutes in milliseconds

  /**
   * Store token data securely
   */
  setTokenData(tokenData: TokenData): void {
    try {
      
      // Store token with expiration (cookie for middleware/server checks)
      this.setSecureCookie(this.TOKEN_KEY, tokenData.token, tokenData.expiresAt);
      // Also store token per-tab for isolation across windows
      if (typeof window !== 'undefined') {
        try { window.sessionStorage.setItem(this.TOKEN_TAB_KEY, tokenData.token); } catch {}
      }
      
      // Store refresh token if available
      if (tokenData.refreshToken) {
        this.setSecureCookie(this.REFRESH_TOKEN_KEY, tokenData.refreshToken, tokenData.expiresAt + (24 * 60 * 60 * 1000)); // 24 hours
      } else {
        // Clear any existing refresh token
        this.deleteCookie(this.REFRESH_TOKEN_KEY);
      }
      
      // Store user data per-tab (avoid cross-tab leakage)
      if (typeof window !== 'undefined') {
        try { window.sessionStorage.setItem(this.USER_TAB_KEY, JSON.stringify(tokenData.user)); } catch {}
      }
      // Optionally still set a minimal user cookie for legacy reads (non-authoritative)
      this.setSecureCookie(this.USER_KEY, JSON.stringify(tokenData.user), tokenData.expiresAt);
      
      // Store expiration timestamp
      this.setSecureCookie(this.EXPIRES_AT_KEY, tokenData.expiresAt.toString(), tokenData.expiresAt);

      // Store session id per-tab so multiple windows can hold different sessions
      if (typeof window !== 'undefined') {
        if (tokenData.sessionId) {
          window.sessionStorage.setItem(this.SESSION_ID_KEY, tokenData.sessionId);
        }
      }
      
      
    } catch (error) {
      throw new Error('Failed to store authentication data');
    }
  }

  /**
   * Get current token data
   */
  getTokenData(): TokenData | null {
    try {
      // Prefer per-tab storage, fall back to cookies
      let token = undefined as string | undefined | null;
      let userStr = undefined as string | undefined | null;
      if (typeof window !== 'undefined') {
        try { token = window.sessionStorage.getItem(this.TOKEN_TAB_KEY); } catch {}
        try { userStr = window.sessionStorage.getItem(this.USER_TAB_KEY); } catch {}
      }
      if (!token) token = this.getSecureCookie(this.TOKEN_KEY);
      if (!userStr) userStr = this.getSecureCookie(this.USER_KEY);
      const expiresAtStr = this.getSecureCookie(this.EXPIRES_AT_KEY);
      const refreshToken = this.getSecureCookie(this.REFRESH_TOKEN_KEY);


      if (!token || !userStr || !expiresAtStr) {
        return null;
      }

      const user = JSON.parse(userStr);
      const expiresAt = parseInt(expiresAtStr);

      const sessionId = this.getSessionId();

      return {
        token,
        refreshToken: refreshToken || undefined,
        expiresAt,
        user,
        sessionId
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * Get current session id stored for this tab
   */
  getSessionId(): string | undefined {
    if (typeof window === 'undefined') return undefined;
    try {
      return window.sessionStorage.getItem(this.SESSION_ID_KEY) || undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * Check if token is valid and not expired
   */
  isTokenValid(): boolean {
    const tokenData = this.getTokenData();
    if (!tokenData) return false;

    const now = Date.now();
    return tokenData.expiresAt > now;
  }

  /**
   * Check if token needs refresh (within buffer time)
   */
  needsRefresh(): boolean {
    const tokenData = this.getTokenData();
    if (!tokenData) return false;

    const now = Date.now();
    const timeUntilExpiry = tokenData.expiresAt - now;
    
    return timeUntilExpiry <= this.REFRESH_BUFFER;
  }

  /**
   * Get current token (if valid)
   */
  getCurrentToken(): string | null {
    if (!this.isTokenValid()) {
      return null;
    }
    return this.getSecureCookie(this.TOKEN_KEY);
  }

  /**
   * Get refresh token
   */
  getRefreshToken(): string | null {
    return this.getSecureCookie(this.REFRESH_TOKEN_KEY);
  }

  /**
   * Update token data (for refresh)
   */
  updateToken(newToken: string, newExpiresAt: number, newRefreshToken?: string): void {
    const tokenData = this.getTokenData();
    if (!tokenData) {
      throw new Error('No existing token data to update');
    }

    this.setTokenData({
      ...tokenData,
      token: newToken,
      expiresAt: newExpiresAt,
      refreshToken: newRefreshToken || tokenData.refreshToken
    });
  }

  /**
   * Clear all token data
   */
  clearTokenData(): void {
    this.deleteCookie(this.TOKEN_KEY);
    this.deleteCookie(this.REFRESH_TOKEN_KEY);
    this.deleteCookie(this.USER_KEY);
    this.deleteCookie(this.EXPIRES_AT_KEY);
  }

  /**
   * Set secure cookie with proper attributes
   */
  private setSecureCookie(name: string, value: string, expiresAt: number): void {
    // Check if we're on the client side
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const expires = new Date(expiresAt);
      const isProduction = process.env.NODE_ENV === 'production';
      const secureFlag = isProduction ? '; secure' : '';
      
      // Escape the value to prevent security issues
      const escapedValue = encodeURIComponent(value);
      const cookieString = `${name}=${escapedValue}; expires=${expires.toUTCString()}; path=/; samesite=lax${secureFlag}`;
      
      document.cookie = cookieString;
      
      // Verify cookie was set
      const verifyCookie = this.getSecureCookie(name);
    } catch (error) {
      throw new Error(`Failed to set cookie: ${name}`);
    }
  }

  /**
   * Get secure cookie value
   */
  private getSecureCookie(name: string): string | null {
    // Check if we're on the client side
    if (typeof window === 'undefined') {
      return null;
    }

    try {
      const nameEQ = name + "=";
      const ca = document.cookie.split(';');
      
      for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) {
          const value = c.substring(nameEQ.length, c.length);
          // Decode the URL-encoded value
          return decodeURIComponent(value);
        }
      }
      return null;
    } catch (error) {
      console.error('🍪 Error reading cookie:', error);
      return null;
    }
  }

  /**
   * Delete cookie
   */
  private deleteCookie(name: string): void {
    // Check if we're on the client side
    if (typeof window === 'undefined') {
      return;
    }

    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  }

  /**
   * Get time until token expires (in milliseconds)
   */
  getTimeUntilExpiry(): number {
    const tokenData = this.getTokenData();
    if (!tokenData) return 0;
    
    const now = Date.now();
    return Math.max(0, tokenData.expiresAt - now);
  }

  /**
   * Get time until refresh is needed (in milliseconds)
   */
  getTimeUntilRefresh(): number {
    const tokenData = this.getTokenData();
    if (!tokenData) return 0;
    
    const now = Date.now();
    const timeUntilExpiry = tokenData.expiresAt - now;
    return Math.max(0, timeUntilExpiry - this.REFRESH_BUFFER);
  }
}

// Export singleton instance
export const tokenStorage = new TokenStorage();
