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
  
  // Token refresh buffer time (5 minutes before actual expiration)
  private readonly REFRESH_BUFFER = 5 * 60 * 1000; // 5 minutes in milliseconds

  /**
   * Store token data securely
   */
  setTokenData(tokenData: TokenData): void {
    try {
      console.log('🔐 Storing token data:', {
        token: tokenData.token.substring(0, 20) + '...',
        user: tokenData.user.username,
        role: tokenData.user.role,
        adminType: tokenData.user.adminType,
        expiresAt: new Date(tokenData.expiresAt).toISOString()
      });
      console.log('🔐 Full token data being stored:', tokenData);
      
      // Store token with expiration
      this.setSecureCookie(this.TOKEN_KEY, tokenData.token, tokenData.expiresAt);
      
      // Store refresh token if available
      if (tokenData.refreshToken) {
        this.setSecureCookie(this.REFRESH_TOKEN_KEY, tokenData.refreshToken, tokenData.expiresAt + (24 * 60 * 60 * 1000)); // 24 hours
      } else {
        // Clear any existing refresh token
        this.deleteCookie(this.REFRESH_TOKEN_KEY);
      }
      
      // Store user data
      this.setSecureCookie(this.USER_KEY, JSON.stringify(tokenData.user), tokenData.expiresAt);
      
      // Store expiration timestamp
      this.setSecureCookie(this.EXPIRES_AT_KEY, tokenData.expiresAt.toString(), tokenData.expiresAt);
      
      console.log('✅ Token data stored successfully');
      
    } catch (error) {
      console.error('Error storing token data:', error);
      throw new Error('Failed to store authentication data');
    }
  }

  /**
   * Get current token data
   */
  getTokenData(): TokenData | null {
    try {
      const token = this.getSecureCookie(this.TOKEN_KEY);
      const userStr = this.getSecureCookie(this.USER_KEY);
      const expiresAtStr = this.getSecureCookie(this.EXPIRES_AT_KEY);
      const refreshToken = this.getSecureCookie(this.REFRESH_TOKEN_KEY);

      console.log('🔍 Retrieving token data:', {
        hasToken: !!token,
        hasUser: !!userStr,
        hasExpiresAt: !!expiresAtStr,
        hasRefreshToken: !!refreshToken
      });

      if (!token || !userStr || !expiresAtStr) {
        console.log('❌ Missing required token data');
        return null;
      }

      const user = JSON.parse(userStr);
      const expiresAt = parseInt(expiresAtStr);

      console.log('✅ Token data retrieved successfully:', {
        user: user.username,
        role: user.role,
        adminType: user.adminType,
        expiresAt: new Date(expiresAt).toISOString(),
        isValid: expiresAt > Date.now()
      });
      console.log('✅ Full user object retrieved:', user);

      return {
        token,
        refreshToken: refreshToken || undefined,
        expiresAt,
        user
      };
    } catch (error) {
      console.error('Error retrieving token data:', error);
      return null;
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
      console.log('🍪 Skipping cookie set on server side:', name);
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
      
      console.log('🍪 Cookie details:', {
        name,
        value: value.substring(0, 20) + '...',
        expires: expires.toUTCString(),
        expiresAt,
        now: new Date().toUTCString(),
        isExpired: expiresAt <= Date.now()
      });
      console.log('🍪 Setting cookie:', name, '=', value.substring(0, 20) + '...');
      
      // Verify cookie was set
      const verifyCookie = this.getSecureCookie(name);
      console.log('🍪 Cookie verification:', name, '=', verifyCookie ? 'SET' : 'NOT SET');
    } catch (error) {
      console.error('🍪 Error setting cookie:', error);
      throw new Error(`Failed to set cookie: ${name}`);
    }
  }

  /**
   * Get secure cookie value
   */
  private getSecureCookie(name: string): string | null {
    // Check if we're on the client side
    if (typeof window === 'undefined') {
      console.log('🍪 Skipping cookie get on server side:', name);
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
          console.log('🍪 Getting cookie:', name, '=', value.substring(0, 20) + '...');
          // Decode the URL-encoded value
          return decodeURIComponent(value);
        }
      }
      console.log('🍪 Cookie not found:', name);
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
      console.log('🍪 Skipping cookie delete on server side:', name);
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
