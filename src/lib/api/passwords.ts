import { apiClient, ApiResponse } from './apiClient';
import { tokenStorage } from '../utils/tokenStorage';

/**
 * Password Management APIs
 */

// Interface for forgot password request
export interface ForgotPasswordRequest {
  email: string;
}

// Interface for forgot password response
export interface ForgotPasswordResponse {
  message?: string;
  success?: boolean;
}

// Interface for forgot password API response
export interface ForgotPasswordApiResponse<T = any> extends ApiResponse<T> {}

// Interface for reset password request
export interface ResetPasswordRequest {
  token: string;
  new_password: string;
  confirm_password: string;
}

// Interface for reset password response
export interface ResetPasswordResponse {
  message?: string;
  success?: boolean;
}

// Interface for reset password API response
export interface ResetPasswordApiResponse<T = any> extends ApiResponse<T> {}

// Interface for change password request
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  confirm_password: string;
}

// Interface for change password response
export interface ChangePasswordResponse {
  message?: string;
  success?: boolean;
}

// Interface for change password API response
export interface ChangePasswordApiResponse<T = any> extends ApiResponse<T> {}

/**
 * Forgot Password API
 * POST /api/password/forgot
 */
export const passwordApi = {
  /**
   * Request password reset
   * @param email - User's email address
   * @returns API response with success status and message
   */
  async forgotPassword(email: string): Promise<ForgotPasswordApiResponse<ForgotPasswordResponse>> {
    try {
      console.log('🔐 Requesting password reset for email:', email);
      
      const requestBody: ForgotPasswordRequest = {
        email
      };
      
      const response = await apiClient.post<ForgotPasswordResponse>(
        '/api/password/forgot',
        requestBody,
        { requireAuth: false } // Forgot password typically doesn't require authentication
      );
      
      console.log('📥 Forgot password API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || response.message || 'Password reset request sent successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to send password reset request',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error requesting password reset:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to send password reset request',
        status: 500
      };
    }
  },

  /**
   * Reset password with token
   * POST /api/password/reset (or the actual endpoint)
   * @param token - Password reset token
   * @param newPassword - New password
   * @param confirmPassword - Confirm password
   * @returns API response with success status and message
   */
  async resetPassword(token: string, newPassword: string, confirmPassword: string): Promise<ResetPasswordApiResponse<ResetPasswordResponse>> {
    try {
      console.log('🔐 Resetting password with token');
      
      const requestBody: ResetPasswordRequest = {
        token,
        new_password: newPassword,
        confirm_password: confirmPassword
      };
      
      const response = await apiClient.post<ResetPasswordResponse>(
        '/api/password/reset', // Update this to the actual endpoint when backend is ready
        requestBody,
        { requireAuth: false } // Password reset doesn't require authentication
      );
      
      console.log('📥 Reset password API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || response.message || 'Password reset successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to reset password',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error resetting password:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to reset password',
        status: 500
      };
    }
  },

  /**
   * Change password (authenticated users only)
   * POST /api/{role}/password/change
   * @param currentPassword - Current password
   * @param newPassword - New password
   * @param confirmPassword - Confirm new password
   * @returns API response with success status and message
   */
  async changePassword(currentPassword: string, newPassword: string, confirmPassword: string): Promise<ChangePasswordApiResponse<ChangePasswordResponse>> {
    try {
      console.log('🔐 Changing password');
      
      // Get user's role from token storage to determine the endpoint
      const tokenData = tokenStorage.getTokenData();
      if (!tokenData || !tokenData.user) {
        return {
          success: false,
          message: 'User not authenticated',
          status: 401
        };
      }

      // Determine the correct endpoint based on user's role
      let endpoint = '';
      const role = tokenData.user.role.toLowerCase();
      
      if (role === 'admin' || role === 'systemadmin' || role === 'opsadmin') {
        endpoint = '/api/admin/password/change';
      } else if (role === 'supervisor') {
        endpoint = '/api/supervisor/password/change';
      } else if (role === 'mentor') {
        endpoint = '/api/mentor/password/change';
      } else if (role === 'student') {
        endpoint = '/api/student/password/change';
      } else {
        return {
          success: false,
          message: `Invalid user role: ${role}`,
          status: 400
        };
      }

      const requestBody: ChangePasswordRequest = {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword
      };
      
      const response = await apiClient.post<ChangePasswordResponse>(
        endpoint,
        requestBody,
        { requireAuth: true } // Change password requires authentication
      );
      
      console.log('📥 Change password API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || response.message || 'Password changed successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to change password',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error changing password:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to change password',
        status: 500
      };
    }
  }
};

