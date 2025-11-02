/**
 * Centralized API Client with Automatic Token Management
 * Handles all API calls with automatic token refresh and validation
 */

import { tokenStorage, TokenData } from '../utils/tokenStorage';
import { refreshToken, validateToken, logoutUser } from './tokenRefresh';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
  isNotFound?: boolean;
  isServerError?: boolean;
  isClientError?: boolean;
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  requireAuth?: boolean;
  skipTokenRefresh?: boolean;
}

class ApiClient {
  private baseUrl: string;
  private refreshPromise: Promise<string | null> | null = null;

  constructor() {
    // Use relative URLs to go through Next.js proxy to backend
    this.baseUrl = '/api';
  }

  /**
   * Make authenticated API request with automatic token management
   */
  async request<T = any>(
    endpoint: string, 
    options: ApiRequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const {
      method = 'GET',
      headers = {},
      body,
      requireAuth = true,
      skipTokenRefresh = false
    } = options;

    try {
      // Get valid token if authentication is required
      let token: string | null = null;
      if (requireAuth) {
        token = await this.getValidToken(skipTokenRefresh);
        if (!token) {
          console.error('❌ No valid token available for authenticated request');
          return {
            success: false,
            message: 'Authentication required',
            status: 401
          };
        }
        
      }

      // Prepare request headers
      const requestHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
        ...headers
      };

      if (token) {
        requestHeaders['Authorization'] = `Bearer ${token}`;
      }

      // Construct the full URL
      const fullUrl = endpoint.startsWith('/api/') ? endpoint : `${this.baseUrl}${endpoint}`;

      // Attach per-tab session id header if available
      const sessionId = tokenStorage.getSessionId?.() as string | undefined;

      // Make the request
      const response = await fetch(fullUrl, {
        method,
        headers: {
          ...requestHeaders,
          ...(sessionId ? { 'X-Session-ID': sessionId } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        // Include credentials so backend session cookie participates when present
        credentials: 'include',
      });

      // Handle token expiration
      if (response.status === 401 && requireAuth && !skipTokenRefresh) {
        // Try to refresh token and retry request
        const refreshedToken = await this.refreshTokenAndRetry();
        if (refreshedToken) {
          return this.request(endpoint, {
            ...options,
            skipTokenRefresh: true
          });
        } else {
          // Refresh failed, redirect to login
          this.handleAuthFailure();
          return {
            success: false,
            message: 'Session expired. Please login again.',
            status: 401
          };
        }
      }

      let data;
      try {
        // Check if response has content before trying to parse
        const contentType = response.headers.get('content-type') || '';
        const text = await response.text();
        
        // If response body is empty, return default error response
        if (!text || !text.trim()) {
          data = {
            message: `Server error: ${response.status} ${response.statusText}`,
            error: 'Empty response from server'
          };
        } else if (contentType.includes('application/json')) {
          // Only parse if it's actually JSON
          const trimmedText = text.trim();
          if (trimmedText.startsWith('{') || trimmedText.startsWith('[')) {
            data = JSON.parse(trimmedText);
          } else {
            data = {
              message: `Server error: ${response.status} ${response.statusText}`,
              error: 'Invalid JSON response from server',
              raw: trimmedText.substring(0, 200)
            };
          }
        } else {
          // Not JSON content type, return text as message
          data = {
            message: text.length < 200 ? text : `Server error: ${response.status} ${response.statusText}`,
            error: 'Non-JSON response from server'
          };
        }
      } catch (jsonError) {
        // If response is not JSON, create a basic error response
        console.error('JSON parse error in apiClient:', jsonError);
        data = {
          message: `Server error: ${response.status} ${response.statusText}`,
          error: 'Invalid JSON response from server'
        };
      }

      const result = {
        success: response.ok,
        data: response.ok ? data : undefined,
        message: data?.message || data?.error || `HTTP ${response.status}: ${response.statusText}`,
        status: response.status,
        isNotFound: response.status === 404,
        isServerError: response.status >= 500,
        isClientError: response.status >= 400 && response.status < 500
      };
      
      return result;

    } catch (error) {
      console.error('API request error:', error);
      return {
        success: false,
        message: 'Network error occurred',
        status: 0
      };
    }
  }

  /**
   * Get valid token, refreshing if necessary
   */
  private async getValidToken(skipRefresh: boolean = false): Promise<string | null> {
    // Check if we have a valid token
    if (tokenStorage.isTokenValid()) {
      return tokenStorage.getCurrentToken();
    }

    // If refresh is skipped, return null
    if (skipRefresh) {
      return null;
    }

    // Check if token needs refresh
    if (tokenStorage.needsRefresh()) {
      return await this.refreshTokenAndRetry();
    }

    return null;
  }

  /**
   * Refresh token and retry
   */
  private async refreshTokenAndRetry(): Promise<string | null> {
    // Prevent multiple simultaneous refresh attempts
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.performTokenRefresh();
    const result = await this.refreshPromise;
    this.refreshPromise = null;
    
    return result;
  }

  /**
   * Perform actual token refresh
   */
  private async performTokenRefresh(): Promise<string | null> {
    try {
      const tokenData = tokenStorage.getTokenData();
      if (!tokenData) {
        return null;
      }

      // If no refresh token is available, we can't refresh
      if (!tokenData.refreshToken) {
        console.warn('No refresh token available, cannot refresh');
        tokenStorage.clearTokenData();
        return null;
      }

      const refreshResponse = await refreshToken(
        tokenData.refreshToken,
        tokenData.user.id
      );

      if (refreshResponse.success && refreshResponse.data) {
        // Update stored token data
        tokenStorage.setTokenData({
          token: refreshResponse.data.token,
          refreshToken: refreshResponse.data.refreshToken || tokenData.refreshToken,
          expiresAt: refreshResponse.data.expiresAt,
          user: refreshResponse.data.user
        });

        return refreshResponse.data.token;
      } else {
        // Refresh failed, clear token data
        tokenStorage.clearTokenData();
        return null;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      tokenStorage.clearTokenData();
      return null;
    }
  }

  /**
   * Handle authentication failure
   */
  private handleAuthFailure(): void {
    // Clear token data
    tokenStorage.clearTokenData();
    
    // Redirect to login page
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  }

  /**
   * Convenience methods for common HTTP methods
   */
  async get<T = any>(endpoint: string, options: Omit<ApiRequestOptions, 'method'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T = any>(endpoint: string, body?: any, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body });
  }

  async put<T = any>(endpoint: string, body?: any, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'PUT', body });
  }

  async delete<T = any>(endpoint: string, options: Omit<ApiRequestOptions, 'method'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

  async patch<T = any>(endpoint: string, body?: any, options: Omit<ApiRequestOptions, 'method' | 'body'> = {}): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'PATCH', body });
  }

  /**
   * Public method to manually refresh token
   */
  async refreshToken(): Promise<boolean> {
    const newToken = await this.refreshTokenAndRetry();
    return newToken !== null;
  }

  /**
   * Public method to logout
   */
  async logout(): Promise<void> {
    try {
      const tokenData = tokenStorage.getTokenData();
      if (tokenData) {
        await logoutUser(tokenData.token, tokenData.refreshToken);
      }
    } catch (error) {
      
      // Continue with local logout even if server logout fails
    } finally {

      // Always clear local token data
      tokenStorage.clearTokenData();

      // Only redirect if we're not already on the login page
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/auth/login')) {
        window.location.href = '/auth/login';
      }

    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return tokenStorage.isTokenValid();
  }

  /**
   * Get current user data
   */
  getCurrentUser(): TokenData['user'] | null {
    const tokenData = tokenStorage.getTokenData();
    return tokenData?.user || null;
  }

  /**
   * Get current token
   */
  getCurrentToken(): string | null {
    return tokenStorage.getCurrentToken();
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
