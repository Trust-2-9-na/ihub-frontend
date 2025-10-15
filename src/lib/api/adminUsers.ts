import { apiClient } from './apiClient';
import { User, UserStats, UserFilters } from '../../types/user';

// Helper function to transform backend user data to frontend format
const transformUserData = (backendUser: any): User => {
  
  // Handle the actual API response format
  const profile = backendUser.profile || {};
  const supervisorProfile = backendUser.supervisor_profile || {};
  const isActive = backendUser.is_active !== undefined ? backendUser.is_active : true;
  
  const transformed: User = {
    user_id: backendUser.user_id || parseInt(backendUser.id) || 0,
    user_uuid: backendUser.user_uuid || backendUser.id?.toString() || '',
    username: backendUser.username || '',
    email: backendUser.email || '',
    role: (backendUser.role || 'Supervisor') as "Student" | "Mentor" | "Supervisor" | "Admin" | "SystemAdmin" | "OpsAdmin",
    is_active: isActive,
    profile: {
      first_name: profile.first_name || '',
      last_name: profile.last_name || '',
      phone: profile.phone || '',
      address: profile.address || '',
      bio: profile.bio || '',
    },
    // Additional fields for different user types
    student_profile: backendUser.student_profile,
    mentor_profile: backendUser.mentor_profile,
    supervisor_profile: backendUser.supervisor_profile,
    // Legacy fields for compatibility
    id: backendUser.user_uuid || backendUser.user_id?.toString() || backendUser.id?.toString() || '',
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
    status: (isActive ? 'active' : 'disabled') as 'active' | 'disabled' | 'pending',
    createdAt: backendUser.created_at || backendUser.createdAt || backendUser.registration_date || '',
    lastLogin: backendUser.last_login || backendUser.lastLogin || backendUser.last_active || '',
    image: profile.image || profile.avatar || profile.profile_picture || '',
    adminType: backendUser.admin_type || undefined,
    privileges: backendUser.privileges || undefined,
    createdBy: backendUser.created_by || undefined,
  };
  
  console.log('✨ Transformed user:', transformed);
  return transformed;
};

// Helper function to transform backend response
const transformUserResponse = (response: any, userType: string) => {
  
  // Check if response.data has users (actual API format)
  if (response.data && response.data.users && Array.isArray(response.data.users)) {
    
    const transformedUsers = response.data.users.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.data.status || `${userType} retrieved successfully`,
      status: response.data.status_code || 200
    };
  } else if (response.data && Array.isArray(response.data)) {
    // Direct array response
    
    const transformedUsers = response.data.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.status || `${userType} retrieved successfully`,
      status: response.status_code || 200
    };
  } else {
    // Fallback for other formats
    return {
      success: response.success || false,
      data: response.data ? [transformUserData(response.data)] : [],
      message: response.message || response.status || 'Unknown response format',
      status: response.status || response.status_code || 500
    };
  }
};

// Admin User Management APIs - UPDATED TO MATCH BACKEND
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

  // GET /api/admin/users/stats - Calculate stats from existing users data
  async getUserStats(): Promise<{ success: boolean; data?: UserStats; message?: string; status?: number }> {
    try {
      // Get all users and calculate stats
      const usersResponse = await this.getAllUsers();
      if (usersResponse.success && usersResponse.data) {
        const users = usersResponse.data;
        const stats: UserStats = {
          total: users.length,
          active: users.filter(u => u.status === 'active').length,
          disabled: users.filter(u => u.status === 'disabled').length,
          pending: users.filter(u => u.status === 'pending').length,
          students: users.filter(u => u.role === 'Student').length,
          supervisors: users.filter(u => u.role === 'Supervisor').length,
          mentors: users.filter(u => u.role === 'Mentor').length,
        };
        
        return {
          success: true,
          data: stats,
          message: 'User statistics calculated successfully',
          status: 200
        };
      }
      
      return {
        success: false,
        message: 'Failed to calculate user statistics',
        status: 500
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to calculate user statistics',
        status: 500
      };
    }
  },

  // PATCH /api/admin/users/{uuid}/status - Update user status (matches backend)
  async updateUserStatus(userId: string, status: 'active' | 'disabled' | 'pending'): Promise<{ success: boolean; message?: string; status?: number }> {
    
    try {
      const response = await apiClient.request<any>(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        body: { status }
      });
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

  // DELETE /api/admin/users/{id} - Delete user (NOT IMPLEMENTED IN BACKEND)
  async deleteUser(userId: string): Promise<{ success: boolean; message?: string; status?: number }> {
    console.log('⚠️ User deletion not implemented in backend:', userId);
    
    return {
      success: false,
      message: 'User deletion not implemented in backend',
      status: 501
    };
  },

  // POST /api/admin/users/{id}/reset-password - Reset user password (NOT IMPLEMENTED IN BACKEND)
  async resetUserPassword(userId: string): Promise<{ success: boolean; message?: string; status?: number }> {
    console.log('⚠️ Password reset not implemented in backend:', userId);
    
    return {
      success: false,
      message: 'Password reset not implemented in backend',
      status: 501
    };
  },

  // GET /api/admin/users/{id} - Get user details (NOT IMPLEMENTED IN BACKEND)
  async getUserById(userId: string): Promise<{ success: boolean; data?: User; message?: string; status?: number }> {
    console.log('⚠️ Get user by ID not implemented in backend:', userId);
    
    return {
      success: false,
      message: 'Get user by ID not implemented in backend',
      status: 501
    };
  },

  // PUT /api/admin/users/{id} - Update user details (NOT IMPLEMENTED IN BACKEND)
  async updateUser(userId: string, userData: Partial<User>): Promise<{ success: boolean; data?: User; message?: string; status?: number }> {
    console.log('⚠️ Update user not implemented in backend:', { userId, userData });
    
    return {
      success: false,
      message: 'Update user not implemented in backend',
      status: 501
    };
  },

  // PUT /api/admin/users/{id}/privileges - Update admin privileges (NOT IMPLEMENTED IN BACKEND)
  async updateAdminPrivileges(userId: string, privileges: any[]): Promise<{ success: boolean; message?: string; status?: number }> {
    console.log('⚠️ Admin privileges update not implemented in backend:', { userId, privileges });
    
    return {
      success: false,
      message: 'Admin privileges update not implemented in backend',
      status: 501
    };
  },

  // POST /api/admin/users/create-admin - Create new admin account (NOT IMPLEMENTED IN BACKEND)
  async createAdmin(adminData: any): Promise<{ success: boolean; data?: any; message?: string; status?: number }> {
    console.log('⚠️ Admin creation not implemented in backend:', adminData);
    
    return {
      success: false,
      message: 'Admin creation not implemented in backend',
      status: 501
    };
  },

  // GET /api/admin/users/{id}/hierarchy - Get admin hierarchy (NOT IMPLEMENTED IN BACKEND)
  async getAdminHierarchy(userId: string): Promise<{ success: boolean; data?: any; message?: string; status?: number }> {
    console.log('⚠️ Admin hierarchy not implemented in backend:', userId);
    
    return {
      success: false,
      message: 'Admin hierarchy not implemented in backend',
      status: 501
    };
  },
};