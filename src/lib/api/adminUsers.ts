import { apiClient } from './apiClient';
import { User, UserStats, UserFilters } from '../../types/user';

// Helper function to transform backend user data to frontend format
const transformUserData = (backendUser: any): User => {
  console.log('🔄 Transforming individual user:', backendUser);
  
  // Handle the actual API response format
  const profile = backendUser.profile || {};
  const supervisorProfile = backendUser.supervisor_profile || {};
  const isActive = backendUser.is_active !== undefined ? backendUser.is_active : true;
  
  const transformed = {
    id: backendUser.user_uuid || backendUser.user_id?.toString() || backendUser.id?.toString() || '',
    username: backendUser.username || '',
    email: backendUser.email || '',
    role: backendUser.role?.toLowerCase() || 'supervisor', // Default to supervisor for supervisor API
    firstName: profile.first_name || '',
    lastName: profile.last_name || '',
    phone: profile.phone || '',
    department: supervisorProfile.department || profile.department || '',
    school: profile.school || profile.institution || '',
    program: profile.program || profile.study_program || '',
    yearOfStudy: profile.year_of_study?.toString() || profile.yearOfStudy?.toString() || '',
    organization: supervisorProfile.organization || profile.organization || profile.company || '',
    expertise: supervisorProfile.expertise || profile.expertise || profile.specialization || '',
    yearsExp: supervisorProfile.years_exp || profile.years_exp || profile.yearsOfExperience || 0,
    status: (isActive ? 'active' : 'disabled') as 'active' | 'disabled' | 'pending', // Explicitly cast to union type
    createdAt: backendUser.created_at || backendUser.createdAt || backendUser.registration_date || '',
    lastLogin: backendUser.last_login || backendUser.lastLogin || backendUser.last_active || '',
    image: profile.image || profile.avatar || profile.profile_picture || '',
    adminType: backendUser.admin_type || undefined, // Added adminType
    privileges: backendUser.privileges || undefined, // Added privileges
    createdBy: backendUser.created_by || undefined, // Added createdBy
  };
  
  console.log('✨ Transformed user:', transformed);
  return transformed;
};

// Helper function to transform backend response
const transformUserResponse = (response: any, userType: string) => {
  console.log(`🔄 Transforming ${userType} response:`, response);
  
  // Check if response.data has users (actual API format)
  if (response.data && response.data.users && Array.isArray(response.data.users)) {
    console.log(`📊 Found users in response.data.users:`, response.data.users);
    
    const transformedUsers = response.data.users.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.data.status || `${userType} retrieved successfully`,
      status: response.data.status_code || 200,
      pagination: response.data.pagination
    };
  } else if (response.data && response.data.supervisors && Array.isArray(response.data.supervisors)) {
    // Handle supervisor-specific API response format
    console.log(`📊 Found supervisors in response.data.supervisors:`, response.data.supervisors);
    
    const transformedUsers = response.data.supervisors.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.data.status || `${userType} retrieved successfully`,
      status: response.data.status_code || 200,
      pagination: response.data.pagination
    };
  } else if (response.data && response.data.data && response.data.data.supervisors && Array.isArray(response.data.data.supervisors)) {
    // API client wrapped the response, so backend data is nested
    console.log(`📊 Found supervisors in response.data.data.supervisors:`, response.data.data.supervisors);
    
    const transformedUsers = response.data.data.supervisors.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.data.data.status || `${userType} retrieved successfully`,
      status: response.data.data.status_code || 200,
      pagination: response.data.data.pagination
    };
  } else if (response.data && response.data.data && response.data.data.users) {
    // API client wrapped the response, so backend data is nested
    console.log(`📊 Found users in response.data.data.users:`, response.data.data.users);
    
    const transformedUsers = response.data.data.users.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.data.data.status || `${userType} retrieved successfully`,
      status: response.data.data.status_code || 200,
      pagination: response.data.data.pagination
    };
  } else if (response.data && Array.isArray(response.data)) {
    // Direct array response
    console.log(`📊 Found direct array of users:`, response.data);
    
    const transformedUsers = response.data.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.message || `${userType} retrieved successfully`,
      status: response.status || 200
    };
  } else {
    // Fallback for other formats
    console.log(`⚠️ Unknown response format:`, response);
    console.log(`⚠️ Response keys:`, Object.keys(response));
    if (response.data) {
      console.log(`⚠️ Response.data keys:`, Object.keys(response.data));
    }
    return {
      success: response.success || false,
      data: [],
      message: response.message || response.status || 'Unknown response format',
      status: response.status || response.status_code || 500
    };
  }
};

// Admin User Management APIs
export const adminUserApi = {
  // GET /api/admin/users - Get all users
  async getAllUsers(filters?: UserFilters): Promise<{ success: boolean; data?: User[]; message?: string; status?: number }> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== 'all') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/admin/users${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformUserResponse(response, 'Users');
  },

  // GET /api/admin/students - Get all students
  async getStudents(filters?: UserFilters): Promise<{ success: boolean; data?: User[]; message?: string; status?: number }> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== 'all') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/admin/students${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformUserResponse(response, 'Students');
  },

  // GET /api/admin/supervisors - Get all supervisors
  async getSupervisors(filters?: UserFilters): Promise<{ success: boolean; data?: User[]; message?: string; status?: number }> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== 'all') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/admin/supervisors${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformUserResponse(response, 'Supervisors');
  },

  // GET /api/admin/mentors - Get all mentors
  async getMentors(filters?: UserFilters): Promise<{ success: boolean; data?: User[]; message?: string; status?: number }> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== 'all') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/admin/mentors${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformUserResponse(response, 'Mentors');
  },

  // GET /api/admin/users/stats - Get user statistics
  async getUserStats(): Promise<{ success: boolean; data?: UserStats; message?: string; status?: number }> {
    const response = await apiClient.get<any>('/api/admin/users/stats');
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
        message: response.message || 'User statistics retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // PUT /api/admin/users/{id}/status - Update user status
  async updateUserStatus(userId: string, status: 'active' | 'disabled' | 'pending'): Promise<{ success: boolean; message?: string; status?: number }> {
    console.log('🚀 Updating user status:', { userId, status });
    
    try {
      const response = await apiClient.put<any>(`/api/admin/users/${userId}/status`, { status });
      console.log('📥 Update user status response:', response);
      
      return {
        success: response.success,
        message: response.message || 'User status updated successfully',
        status: response.status || 200
      };
    } catch (error) {
      console.error('❌ Error updating user status:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update user status',
        status: 500
      };
    }
  },

  // DELETE /api/admin/users/{id} - Delete user
  async deleteUser(userId: string): Promise<{ success: boolean; message?: string; status?: number }> {
    console.log('🚀 Deleting user:', userId);
    
    try {
      const response = await apiClient.delete<any>(`/api/admin/users/${userId}`);
      console.log('📥 Delete user response:', response);
      
      return {
        success: response.success,
        message: response.message || 'User deleted successfully',
        status: response.status || 200
      };
    } catch (error) {
      console.error('❌ Error deleting user:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete user',
        status: 500
      };
    }
  },

  // POST /api/admin/users/{id}/reset-password - Reset user password
  async resetUserPassword(userId: string): Promise<{ success: boolean; message?: string; status?: number }> {
    console.log('🚀 Resetting user password:', userId);
    
    try {
      const response = await apiClient.post<any>(`/api/admin/users/${userId}/reset-password`, {});
      console.log('📥 Reset password response:', response);
      
      return {
        success: response.success,
        message: response.message || 'Password reset email sent successfully',
        status: response.status || 200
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

  // GET /api/admin/users/{id} - Get user details
  async getUserDetails(userId: string): Promise<{ success: boolean; data?: User; message?: string; status?: number }> {
    const response = await apiClient.get<any>(`/api/admin/users/${userId}`);
    
    if (response.success && response.data) {
      return {
        success: true,
        data: transformUserData(response.data),
        message: response.message || 'User details retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // PUT /api/admin/users/{id} - Update user details
  async updateUser(userId: string, userData: Partial<User>): Promise<{ success: boolean; data?: User; message?: string; status?: number }> {
    console.log('🚀 Updating user:', { userId, userData });
    
    try {
      const response = await apiClient.put<any>(`/api/admin/users/${userId}`, userData);
      console.log('📥 Update user response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: transformUserData(response.data),
          message: response.message || 'User updated successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update user',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error updating user:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update user',
        status: 500
      };
    }
  },

  // PUT /api/admin/users/{id}/privileges - Update admin privileges
  async updateAdminPrivileges(userId: string, privileges: any[]): Promise<{ success: boolean; message?: string; status?: number }> {
    console.log('🚀 Updating admin privileges:', { userId, privileges });
    
    try {
      const response = await apiClient.put<any>(`/api/admin/users/${userId}/privileges`, { privileges });
      console.log('📥 Update admin privileges response:', response);
      
      return {
        success: response.success,
        message: response.message || 'Admin privileges updated successfully',
        status: response.status || 200
      };
    } catch (error) {
      console.error('❌ Error updating admin privileges:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update admin privileges',
        status: 500
      };
    }
  },

  // POST /api/admin/users/create-admin - Create new admin account
  async createAdmin(adminData: any): Promise<{ success: boolean; data?: any; message?: string; status?: number }> {
    console.log('🚀 Creating admin:', adminData);
    
    try {
      const response = await apiClient.post<any>('/api/admin/users/create-admin', adminData);
      console.log('📥 Create admin response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: transformUserData(response.data),
          message: response.message || 'Admin created successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to create admin',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error creating admin:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create admin',
        status: 500
      };
    }
  },

  // GET /api/admin/users/{id}/hierarchy - Get admin hierarchy
  async getAdminHierarchy(userId: string): Promise<{ success: boolean; data?: any; message?: string; status?: number }> {
    const response = await apiClient.get<any>(`/api/admin/users/${userId}/hierarchy`);
    
    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
        message: response.message || 'Admin hierarchy retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },
};
