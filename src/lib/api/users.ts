import { apiClient } from './apiClient';
import { tokenStorage } from '../utils/tokenStorage';
import { User } from "../../context/AuthContext";
import { 
  UsersApiResponse, 
  StudentsApiResponse, 
  SupervisorsApiResponse, 
  MentorsApiResponse,
  UserStats, 
  UserFilters 
} from '../../types/user';
import { normalizeProfileAvatar } from '../utils/avatarUtils';







// =====================================================
//                    TYPE DEFINITIONS
// =====================================================

// Types for enable/disable users API
interface UpdatedUserStatus {
  full_name: string;
  is_active: boolean;
  user_id: number;
}

export interface UpdateUsersStatusResponse {
  data: {
    skipped_users: any[] | null;
    updated_users: UpdatedUserStatus[];
  };
  status: string;
  status_code: number;
}

// Base profile data that all users have
export interface BaseProfileData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  bio: string;
  avatar?: string; // Avatar image URL or base64 string
}

// Student-specific profile data
export interface StudentProfileData extends BaseProfileData {
  school: string;
  program: string;
  year_of_study: string;
}

// Mentor-specific profile data
export interface MentorProfileData extends BaseProfileData {
  department: string;
  organization: string;
  expertise: string;
  years_exp: number;
}

// Supervisor-specific profile data
export interface SupervisorProfileData extends BaseProfileData {
  department: string;
  organization: string;
  expertise: string;
  years_exp: number;
}

// Create user request interface
export interface CreateUserRequest {
  email: string;
  password?: string; // Optional - not required for supervisor and opsadmin accounts
  role_name: string; // Backend expects 'role_name' field
  FirstName: string;
  LastName: string;
  // Supervisor/OpsAdmin specific fields
  Department?: string;
  Organization?: string;
  Expertise?: string;
  YearsExp?: number;
}

// Union type for all profile data
export type ProfileUpdateData = StudentProfileData | MentorProfileData | SupervisorProfileData;

// Legacy interface for backward compatibility
export interface LegacyProfileUpdateData {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  phone?: string;
  department?: string;
}

export interface ProfileResponse {
  success: boolean;
  data?: {
    profile: any;
  };
  user?: User; // Keep for backward compatibility
  message?: string;
}
















// =====================================================
//                    HELPER FUNCTIONS
// =====================================================

// Helper function to transform backend user data to frontend format
const transformUserData = (backendUser: any): User => {
  
  // Handle the actual API response format
  const profile = backendUser.profile || {};
  const roleInfo = backendUser.role_info || {};
  const isActive = backendUser.is_active !== undefined ? backendUser.is_active : true;
  
  const transformed: any = {
    user_id: backendUser.user_id || parseInt(backendUser.id) || 0,
    user_uuid: backendUser.user_uuid || backendUser.id?.toString() || '',
    username: backendUser.username || '',
    email: backendUser.email || '',
    role: (backendUser.role || 'Supervisor') as any,
    is_active: isActive,
    profile: {
      first_name: profile.first_name || '',
      last_name: profile.last_name || '',
      phone: profile.phone || '',
      address: profile.address || '',
      bio: profile.bio || '',
    },
    // Additional fields for different user types based on role_info
    student_profile: backendUser.role === 'Student' ? {
      StudentProfileID: backendUser.user_id,
      UserID: backendUser.user_id,
      school: roleInfo.school || '',
      program: roleInfo.program || '',
      year_of_study: roleInfo.year_of_study || ''
    } : undefined,
    mentor_profile: backendUser.role === 'Mentor' ? {
      MentorProfileID: backendUser.user_id,
      UserID: backendUser.user_id,
      department: roleInfo.department || '',
      organization: roleInfo.organization || '',
      expertise: roleInfo.expertise || '',
      years_exp: roleInfo.years_exp || 0
    } : undefined,
    supervisor_profile: backendUser.role === 'Supervisor' ? {
      SupervisorID: backendUser.user_id,
      UserID: backendUser.user_id,
      department: roleInfo.department || '',
      expertise: roleInfo.expertise || '',
      years_exp: roleInfo.years_exp || 0,
      organization: roleInfo.organization || ''
    } : undefined,
    // Legacy fields for compatibility
    id: backendUser.user_uuid || backendUser.user_id?.toString() || backendUser.id?.toString() || '',
    firstName: profile.first_name || '',
    lastName: profile.last_name || '',
    phone: profile.phone || '',
    department: roleInfo.department || '',
    school: roleInfo.school || '',
    program: roleInfo.program || '',
    yearOfStudy: roleInfo.year_of_study?.toString() || '',
    organization: roleInfo.organization || '',
    expertise: roleInfo.expertise || '',
    yearsExp: roleInfo.years_exp || 0,
    status: (isActive ? 'active' : 'disabled') as 'active' | 'disabled' | 'pending',
    createdAt: backendUser.created_at || backendUser.createdAt || backendUser.registration_date || '',
    lastLogin: backendUser.last_login || backendUser.lastLogin || backendUser.last_active || '',
    image: profile.avatar_url || profile.image || profile.avatar || profile.profile_picture || '',
    adminType: backendUser.admin_type || undefined,
    privileges: backendUser.privileges || undefined,
    createdBy: backendUser.created_by || undefined,
  };
  
  console.log('✨ Transformed user:', transformed);
  return transformed;
};






// Helper function to normalize avatar URLs in profile response data
const normalizeProfileResponse = (data: any): any => {
  if (!data) return data;

  let normalizedData = { ...data };

  // Normalize profiles array if present
  if (normalizedData.profiles && Array.isArray(normalizedData.profiles)) {
    normalizedData.profiles = normalizedData.profiles.map((profile: any) => normalizeProfileAvatar(profile));
  }

  // Normalize nested data.profiles array if present
  if (normalizedData.data?.profiles && Array.isArray(normalizedData.data.profiles)) {
    normalizedData = {
      ...normalizedData,
      data: {
        ...normalizedData.data,
        profiles: normalizedData.data.profiles.map((profile: any) => normalizeProfileAvatar(profile))
      }
    };
  }

  // Normalize single profile object if present
  if (normalizedData.profile) {
    normalizedData.profile = normalizeProfileAvatar(normalizedData.profile);
  }

  if (normalizedData.data?.profile) {
    normalizedData = {
      ...normalizedData,
      data: {
        ...normalizedData.data,
        profile: normalizeProfileAvatar(normalizedData.data.profile)
      }
    };
  }

  return normalizedData;
};

// Helper function to transform backend response
const transformUserResponse = (response: any, userType: string) => {
  
  // Check if response.data.data has users (actual API format)
  if (response.data && response.data.data && response.data.data.users && Array.isArray(response.data.data.users)) {
    
    const transformedUsers = response.data.data.users.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.data.status || `${userType} retrieved successfully`,
      status: response.data.status_code || 200
    };
  } else if (response.data && response.data.data && response.data.data.mentors && Array.isArray(response.data.data.mentors)) {
    // Handle nested mentors array: { data: { data: { mentors: [...] } } }
    const transformedUsers = response.data.data.mentors.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.data.status || `${userType} retrieved successfully`,
      status: response.data.status_code || 200
    };
  } else if (response.data && response.data.users && Array.isArray(response.data.users)) {
    
    const transformedUsers = response.data.users.map(transformUserData);
    
    return {
      success: true,
      data: transformedUsers,
      message: response.data.status || `${userType} retrieved successfully`,
      status: response.data.status_code || 200
    };
  } else if (response.data && response.data.mentors && Array.isArray(response.data.mentors)) {
    // Handle mentors array: { data: { mentors: [...] } }
    const transformedUsers = response.data.mentors.map(transformUserData);
    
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






// Common helper function for error handling
const createErrorResponse = (error: unknown, defaultMessage: string, status: number = 500) => {
  console.error('❌ API Error:', error);
  
  return {
    success: false,
    message: error instanceof Error ? error.message : defaultMessage,
    status
  };
};
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              ***************** 
***************                           STUDENT USER API                                  *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

// Student User Management APIs
export const studentUserApi = {


  // GET /api/student/profile - Get student profile
  async getProfile(): Promise<ProfileResponse> {
    try {
      const url = `/api/student/profile`;
      
      console.log('🔍 Student Profile API Debug:', {
        finalUrl: url
      });
      
      const response = await apiClient.get(url);
      
      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to fetch profile',
        };
      }

      return {
        success: true,
        data: response.data,
        user: response.data?.data?.profile,
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
    }
  },






  // PUT /api/student/profile - Update student profile
  async updateProfile(profileData: StudentProfileData): Promise<ProfileResponse> {
    try {
      const response = await apiClient.put('/api/student/profile', profileData);

      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to update profile',
        };
      }

      return {
        success: true,
        user: response.data?.profile,
        message: response.data?.status || 'Profile updated successfully',
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
    }
  },


};















/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                         MENTOR USER API                                    *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Mentor User Management APIs
export const mentorUserApi = {


  // GET /api/mentor/profile - Get mentor profile
  async getProfile(): Promise<ProfileResponse> {
    try {
      const url = `/api/mentor/profile`;
      
      console.log('🔍 Mentor Profile API Debug:', {
        finalUrl: url
      });
      
      const response = await apiClient.get(url);
      
      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to fetch profile',
        };
      }

      return {
        success: true,
        data: response.data,
        user: response.data?.data?.profile,
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
    }
  },






  // PUT /api/mentor/profile - Update mentor profile
  async updateProfile(profileData: MentorProfileData): Promise<ProfileResponse> {
    try {
      const response = await apiClient.put('/api/mentor/profile', profileData);

      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to update profile',
        };
      }

      return {
        success: true,
        user: response.data?.profile,
        message: response.data?.status || 'Profile updated successfully',
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
    }
  },


};















/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                       SUPERVISOR USER API                                  *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Supervisor User Management APIs
export const supervisorUserApi = {

  // GET /api/supervisor/profile - Get supervisor profile
  async getProfile(): Promise<ProfileResponse> {
    try {
      const url = `/api/supervisor/profile`;
      
      console.log('🔍 Supervisor Profile API Debug:', {
        finalUrl: url
      });
      
      const response = await apiClient.get(url);
      
      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to fetch profile',
        };
      }

      return {
        success: true,
        data: response.data,
        user: response.data?.data?.profile,
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
    }
  },






  // PUT /api/supervisor/profile - Update supervisor profile
  async updateProfile(profileData: SupervisorProfileData): Promise<ProfileResponse> {
    try {
      const response = await apiClient.put('/api/supervisor/profile', profileData);

      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to update profile',
        };
      }

      return {
        success: true,
        user: response.data?.profile,
        message: response.data?.status || 'Profile updated successfully',
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
    }

  },




  // GET /api/supervisor/mentors - Get mentors for supervisor
  async getMentors(filters?: UserFilters): Promise<{ success: boolean; data?: User[]; message?: string; status?: number }> {
    try {
      const queryParams = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== '' && value !== 'all') {
            queryParams.append(key, value.toString());
          }
        });
      }
      const endpoint = `/api/supervisor/mentors${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await apiClient.get<any>(endpoint);
      return transformUserResponse(response, 'Mentors');
    } catch (error) {
      return createErrorResponse(error, 'Failed to fetch mentors for supervisor');
    }
  },
};
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                         SYSTEM ADMIN USER API                              *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

// System Admin User Management APIs
export const systemAdminUserApi = {


  // POST /api/admin/user/create - Create new user (supports supervisor and opsadmin)
  async createUser(userData: CreateUserRequest): Promise<{ success: boolean; data?: any; message?: string; status?: number }> {
    try {
      console.log('🔨 Creating user with data:', JSON.stringify(userData, null, 2));
      
      const response = await apiClient.post<any>('/api/admin/user/create', userData);
      
      console.log('📥 Backend response:', JSON.stringify(response, null, 2));
      
      if (response.success) {
        return {
          success: true,
          data: response.data,
          message: response.message || 'User created successfully',
          status: response.status || 201
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to create user',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error creating user:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create user',
        status: 500
      };
    }
  },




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
          active: users.filter((u: any) => u.is_active).length,
          disabled: users.filter((u: any) => !u.is_active).length,
          pending: users.filter((u: any) => u.status === 'pending').length,
          students: users.filter((u: any) => u.role === 'Student').length,
          supervisors: users.filter((u: any) => u.role === 'Supervisor').length,
          mentors: users.filter((u: any) => u.role === 'Mentor').length,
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





  // PATCH /api/admin/users/{uuid}/status - Update user status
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





  // GET /api/admin/profile - Get admin profile
  async getProfile(userId: string): Promise<ProfileResponse> {
    try {
      const url = `/api/admin/profile?user_id=${encodeURIComponent(userId)}`;
      
      console.log('🔍 Admin Profile API Debug:', {
        userId,
        finalUrl: url
      });
      
      const response = await apiClient.get(url);
      
      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to fetch profile',
        };
      }

      return {
        success: true,
        data: response.data,
        user: response.data?.data?.profile,
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
    }
  },






  // PUT /api/admin/profile - Update admin profile
  async updateProfile(profileData: BaseProfileData): Promise<ProfileResponse> {
    try {
      const response = await apiClient.put('/api/admin/profile', profileData);

      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to update profile',
        };
      }

      return {
        success: true,
        user: response.data?.profile,
        message: response.data?.status || 'Profile updated successfully',
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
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
    
    return {
      success: false,
      message: 'Password reset not implemented in backend',
      status: 501
    };
  },






  // GET /api/admin/users/{id} - Get user details (NOT IMPLEMENTED IN BACKEND)
  async getUserById(userId: string): Promise<{ success: boolean; data?: User; message?: string; status?: number }> {
    
    return {
      success: false,
      message: 'Get user by ID not implemented in backend',
      status: 501
    };
  },





  // PUT /api/admin/users/{id} - Update user details (NOT IMPLEMENTED IN BACKEND)
  async updateUser(userId: string, userData: Partial<User>): Promise<{ success: boolean; data?: User; message?: string; status?: number }> {
    
    return {
      success: false,
      message: 'Update user not implemented in backend',
      status: 501
    };
  },





  // PUT /api/admin/users/{id}/privileges - Update admin privileges (NOT IMPLEMENTED IN BACKEND)
  async updateAdminPrivileges(userId: string, privileges: any[]): Promise<{ success: boolean; message?: string; status?: number }> {
    
    return {
      success: false,
      message: 'Admin privileges update not implemented in backend',
      status: 501
    };
  },





  // POST /api/admin/users/create-admin - Create new admin account (NOT IMPLEMENTED IN BACKEND)
  async createAdmin(adminData: any): Promise<{ success: boolean; data?: any; message?: string; status?: number }> {
    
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















/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                       OPERATIONS ADMIN USER API                             *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Operations Admin User Management APIs
export const operationsAdminUserApi = {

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
          active: users.filter((u: any) => u.is_active).length,
          disabled: users.filter((u: any) => !u.is_active).length,
          pending: users.filter((u: any) => u.status === 'pending').length,
          students: users.filter((u: any) => u.role === 'Student').length,
          supervisors: users.filter((u: any) => u.role === 'Supervisor').length,
          mentors: users.filter((u: any) => u.role === 'Mentor').length,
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





  // PATCH /api/admin/users/{uuid}/status - Update user status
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





  // GET /api/admin/profile - Get admin profile
  async getProfile(userId: string): Promise<ProfileResponse> {
    try {
      const url = `/api/admin/profile?user_id=${encodeURIComponent(userId)}`;
      
      console.log('🔍 Operations Admin Profile API Debug:', {
        userId,
        finalUrl: url
      });
      
      const response = await apiClient.get(url);
      
      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to fetch profile',
        };
      }

      return {
        success: true,
        data: response.data,
        user: response.data?.data?.profile,
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
    }
  },





  // PUT /api/admin/profile - Update admin profile
  async updateProfile(profileData: BaseProfileData): Promise<ProfileResponse> {
    try {
      const response = await apiClient.put('/api/admin/profile', profileData);

      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to update profile',
        };
      }

      return {
        success: true,
        user: response.data?.profile,
        message: response.data?.status || 'Profile updated successfully',
      };
    } catch (error) {
      return createErrorResponse(error, 'Network error occurred');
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
    
    return {
      success: false,
      message: 'Password reset not implemented in backend',
      status: 501
    };
  },






  // GET /api/admin/users/{id} - Get user details (NOT IMPLEMENTED IN BACKEND)
  async getUserById(userId: string): Promise<{ success: boolean; data?: User; message?: string; status?: number }> {
    
    return {
      success: false,
      message: 'Get user by ID not implemented in backend',
      status: 501
    };
  },






  // PUT /api/admin/users/{id} - Update user details (NOT IMPLEMENTED IN BACKEND)
  async updateUser(userId: string, userData: Partial<User>): Promise<{ success: boolean; data?: User; message?: string; status?: number }> {
    
    return {
      success: false,
      message: 'Update user not implemented in backend',
      status: 501
    };
  },






  // PUT /api/admin/users/{id}/privileges - Update admin privileges (NOT IMPLEMENTED IN BACKEND)
  async updateAdminPrivileges(userId: string, privileges: any[]): Promise<{ success: boolean; message?: string; status?: number }> {
    
    return {
      success: false,
      message: 'Admin privileges update not implemented in backend',
      status: 501
    };
  },






  // POST /api/admin/users/create-admin - Create new admin account (NOT IMPLEMENTED IN BACKEND)
  async createAdmin(adminData: any): Promise<{ success: boolean; data?: any; message?: string; status?: number }> {
    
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







// =====================================================
//                    LEGACY FUNCTIONS
// =====================================================

/**
 * Get all users from the admin API (legacy function)
 */
export async function getAllUsers(): Promise<UsersApiResponse> {
  // Check if user is authenticated and has admin role
  const tokenData = tokenStorage.getTokenData();
  if (!tokenData || !tokenData.user) {
    throw new Error('User is not authenticated. Please log in.');
  }
  
  // Check if user has admin privileges (normalize to lowercase)
  const userRole = tokenData.user.role;
  const roleLower = (userRole || '').toLowerCase();
  const isAdmin = roleLower === 'admin' || roleLower === 'systemadmin' || roleLower === 'opsadmin';
  
  console.log('🔍 Admin Role Check:', {
    userRole,
    roleLower,
    isAdmin,
    tokenDataUser: tokenData.user
  });
  
  if (!isAdmin) {
    throw new Error('Access denied. Admin privileges required to access user data.');
  }

  console.log('🔗 Fetching all users from /api/admin/users');
  const response = await apiClient.get<UsersApiResponse>('/api/admin/users');
  
  console.log('📥 Users API Response:', {
    success: response.success,
    status: response.status,
    message: response.message,
    hasData: !!response.data
  });
  
  if (response.success && response.data) {
    console.log('📊 Raw Users Data:', response.data);
    if (response.data.data && response.data.data.users && response.data.data.users.length > 0) {
      console.log('👤 First User Sample:', response.data.data.users[0]);
    }
  }
  
  if (!response.success) {
    // Handle authentication errors specifically
    if (response.status === 401 || response.status === 403) {
      const errorMessage = `Authentication required. Please log in to access user data. (Status: ${response.status})`;
      console.error('❌ Users API Authentication Error:', errorMessage);
      throw new Error(errorMessage);
    }
    
    const errorMessage = `Failed to fetch users: ${response.message || 'Unknown error'} (Status: ${response.status})`;
    console.error('❌ Users API Error:', errorMessage);
    throw new Error(errorMessage);
  }
  
  return response.data!;
}





/**
 * Get all students from the admin API (legacy function)
 */
export async function getAllStudents(): Promise<StudentsApiResponse> {
  // Check if user is authenticated and has admin role
  const tokenData = tokenStorage.getTokenData();
  if (!tokenData || !tokenData.user) {
    throw new Error('User is not authenticated. Please log in.');
  }
  
  // Check if user has admin privileges (normalize to lowercase)
  const userRole = tokenData.user.role;
  const roleLower = (userRole || '').toLowerCase();
  const isAdmin = roleLower === 'admin' || roleLower === 'systemadmin' || roleLower === 'opsadmin';
  
  if (!isAdmin) {
    throw new Error('Access denied. Admin privileges required to access student data.');
  }

  console.log('🔗 Fetching all students from /api/admin/students');
  const response = await apiClient.get<StudentsApiResponse>('/api/admin/students');
  
  console.log('📥 Students API Response:', {
    success: response.success,
    status: response.status,
    message: response.message,
    hasData: !!response.data
  });
  
  if (!response.success) {
    // Handle authentication errors specifically
    if (response.status === 401 || response.status === 403) {
      const errorMessage = `Authentication required. Please log in to access student data. (Status: ${response.status})`;
      console.error('❌ Students API Authentication Error:', errorMessage);
      throw new Error(errorMessage);
    }
    
    const errorMessage = `Failed to fetch students: ${response.message || 'Unknown error'} (Status: ${response.status})`;
    console.error('❌ Students API Error:', errorMessage);
    throw new Error(errorMessage);
  }
  
  return response.data!;
}




/**
 * Get all supervisors from the admin API (legacy function)
 */
export async function getAllSupervisors(): Promise<SupervisorsApiResponse> {
  // Check if user is authenticated and has admin role
  const tokenData = tokenStorage.getTokenData();
  if (!tokenData || !tokenData.user) {
    throw new Error('User is not authenticated. Please log in.');
  }
  
  // Check if user has admin privileges (normalize to lowercase)
  const userRole = tokenData.user.role;
  const roleLower = (userRole || '').toLowerCase();
  const isAdmin = roleLower === 'admin' || roleLower === 'systemadmin' || roleLower === 'opsadmin';
  
  if (!isAdmin) {
    throw new Error('Access denied. Admin privileges required to access supervisor data.');
  }

  const response = await apiClient.get<SupervisorsApiResponse>('/api/admin/supervisors');
  
  if (!response.success) {
    // Handle authentication errors specifically
    if (response.status === 401 || response.status === 403) {
      const errorMessage = `Authentication required. Please log in to access supervisor data. (Status: ${response.status})`;
      console.error('❌ Supervisors API Authentication Error:', errorMessage);
      throw new Error(errorMessage);
    }
    
    throw new Error(response.message || 'Failed to fetch supervisors');
  }
  
  return response.data!;
}






/**
 * Get all mentors from the admin API (legacy function)
 */
export async function getAllMentors(): Promise<MentorsApiResponse> {
  // Check if user is authenticated and has admin role
  const tokenData = tokenStorage.getTokenData();
  if (!tokenData || !tokenData.user) {
    throw new Error('User is not authenticated. Please log in.');
  }
  
  // Check if user has admin privileges (normalize to lowercase)
  const userRole = tokenData.user.role;
  const roleLower = (userRole || '').toLowerCase();
  const isAdmin = roleLower === 'admin' || roleLower === 'systemadmin' || roleLower === 'opsadmin';
  
  if (!isAdmin) {
    throw new Error('Access denied. Admin privileges required to access mentor data.');
  }

  const response = await apiClient.get<MentorsApiResponse>('/api/admin/mentors');
  
  if (!response.success) {
    // Handle authentication errors specifically
    if (response.status === 401 || response.status === 403) {
      const errorMessage = `Authentication required. Please log in to access mentor data. (Status: ${response.status})`;
      console.error('❌ Mentors API Authentication Error:', errorMessage);
      throw new Error(errorMessage);
    }
    
    throw new Error(response.message || 'Failed to fetch mentors');
  }
  
  return response.data!;
}





/**
 * Enable/Disable single or multiple users (admin only) (legacy function)
 */
export async function updateUsersStatus(userIds: number[], enable: boolean): Promise<UpdateUsersStatusResponse> {
  // Auth check
  const tokenData = tokenStorage.getTokenData();
  if (!tokenData || !tokenData.user) {
    throw new Error('User is not authenticated. Please log in.');
  }

  // Admin check (case-insensitive)
  const roleLower = (tokenData.user.role || '').toLowerCase();
  const isAdmin = roleLower === 'admin' || roleLower === 'systemadmin' || roleLower === 'opsadmin';
  if (!isAdmin) {
    throw new Error('Access denied. Admin privileges required to update user status.');
  }

  console.log('🔧 Updating user status via /api/admin/users/status', { userIds, enable });

  const response = await apiClient.patch<UpdateUsersStatusResponse>('/api/admin/users/status', {
    user_ids: userIds,
    enable
  });

  if (!response.success) {
    // Handle authentication errors specifically
    if (response.status === 401 || response.status === 403) {
      const errorMessage = `Authentication required. Please log in to update user status. (Status: ${response.status})`;
      console.error('❌ Users Status API Authentication Error:', errorMessage);
      throw new Error(errorMessage);
    }

    const errorMessage = `Failed to update user status: ${response.message || 'Unknown error'} (Status: ${response.status})`;
    console.error('❌ Users Status API Error:', errorMessage);
    throw new Error(errorMessage);
  }

  // The backend returns the shape directly in data
  return response.data!;
}





// Convenience helpers (legacy functions)
export async function enableUsers(userIds: number[]): Promise<UpdateUsersStatusResponse> {
  return updateUsersStatus(userIds, true);
}




export async function disableUsers(userIds: number[]): Promise<UpdateUsersStatusResponse> {
  return updateUsersStatus(userIds, false);
}




export async function enableUser(userId: number): Promise<UpdateUsersStatusResponse> {
  return enableUsers([userId]);
}



export async function disableUser(userId: number): Promise<UpdateUsersStatusResponse> {
  return disableUsers([userId]);
}



/**
 * Get user profile by ID (legacy function for compatibility)
 * Note: This endpoint may not exist on the backend server
 */
export async function getUserProfileById(userId: string): Promise<User> {
  try {
    const response = await apiClient.get<User>(`/api/users/${userId}`);
    
    if (!response.success) {
      // Provide more specific error messages based on the response
      if (response.isNotFound) {
        throw new Error(`User with ID ${userId} not found. The API endpoint /api/users/${userId} may not exist on the backend server.`);
      } else if (response.isServerError) {
        throw new Error(`Server error while fetching user profile: ${response.message}`);
      } else if (response.isClientError) {
        throw new Error(`Client error while fetching user profile: ${response.message}`);
      } else {
        throw new Error(response.message || 'Failed to fetch user profile');
      }
    }
    
    return response.data!;
  } catch (error) {
    // If it's already our custom error, re-throw it
    if (error instanceof Error && error.message.includes('not found')) {
      throw error;
    }
    
    // For network errors or other issues, provide a more helpful message
    console.error('getUserProfileById error:', error);
    throw new Error(`Failed to fetch user profile for ID ${userId}. This may be because the API endpoint /api/users/${userId} doesn't exist on the backend server.`);
  }
}

/**
 * Update user details by admin (legacy function)
 */
export async function updateUserByAdmin(userId: number, payload: any) {
  // Admins should hit the admin endpoint to update user
  const response = await apiClient.patch(`/api/admin/users/${userId}`, payload);
  return response;
}

/**
 * Legacy assignment functions - re-exported from userAssignments.ts
 * These are kept for backward compatibility
 */
export { 
  assignSupervisorsToCohort,
  removeSupervisorFromCohort
} from './userAssignments';

/**
 * Get supervisors assigned to a specific cohort (legacy function)
 */
export async function getCohortSupervisors(cohortId: string): Promise<User[]> {
  try {
    const response = await apiClient.get<User[]>(`/api/admin/supervisors/cohort/${cohortId}`);

    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch cohort supervisors');
    }

    return response.data || [];
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Failed to fetch cohort supervisors');
  }
}

/**
 * Transform API user data to legacy format for compatibility (legacy function)
 */
export function transformUserToLegacyFormat(user: any): any {
  // Add safety checks for undefined/null values
  const safeRole = user.role || 'unknown';
  const safeProfile = user.profile || { first_name: '', last_name: '' };
  
  

  return {
    id: user.user_uuid || user.id,
    firstName: safeProfile.first_name || '',
    lastName: safeProfile.last_name || '',
    email: user.email || '',
    username: user.username || '',
    role: safeRole.toLowerCase(),
    status: user.is_active ? 'active' : 'disabled',
    phone: safeProfile.phone || '',
    department: user.student_profile?.school || user.mentor_profile?.department || user.supervisor_profile?.department || '',
    school: user.student_profile?.school || '',
    program: user.student_profile?.program || '',
    yearOfStudy: user.student_profile?.year_of_study || '',
    organization: user.mentor_profile?.organization || user.supervisor_profile?.organization || '',
    expertise: user.mentor_profile?.expertise || user.supervisor_profile?.expertise || '',
    yearsExp: user.mentor_profile?.years_exp || user.supervisor_profile?.years_exp || 0,
    createdAt: new Date().toISOString(), // API doesn't provide this
    lastLogin: null, // API doesn't provide this
    image: null, // API doesn't provide this
    adminType: safeRole === 'SystemAdmin' ? 'SystemAdmin' : safeRole === 'OpsAdmin' ? 'OpsAdmin' : undefined,
    privileges: [], // Would need separate API call
    createdBy: undefined // API doesn't provide this
  };
}

// =====================================================
//                    LEGACY EXPORTS
// =====================================================

// For backward compatibility, export the old adminUserApi as an alias
export const adminUserApi = systemAdminUserApi;

// Legacy profile functions for backward compatibility
export const updateUserProfile = async (
  userId: string,
  profileData: ProfileUpdateData,
  userRole: string,
  avatarFile?: File | null
): Promise<ProfileResponse> => {
  try {
    // Determine the correct endpoint based on user role
    const getProfileEndpoint = (role: string) => {
      switch (role) {
        case 'student':
          return '/api/student/profile';
        case 'mentor':
          return '/api/mentor/profile';
        case 'supervisor':
          return '/api/supervisor/profile';
        case 'admin':
          return '/api/admin/profile';
        default:
          throw new Error(`Unsupported user role: ${role}`);
      }
    };

    const endpoint = getProfileEndpoint(userRole);
    
    // If avatar file is provided, use multipart/form-data
    if (avatarFile) {
      const formData = new FormData();
      
      // Append all profile fields to FormData (only if they have values)
      // Backend's ptr() function returns nil for empty strings, so we only append non-empty values
      if (profileData.first_name && profileData.first_name.trim()) {
        formData.append('first_name', profileData.first_name);
      }
      if (profileData.last_name && profileData.last_name.trim()) {
        formData.append('last_name', profileData.last_name);
      }
      if (profileData.email && profileData.email.trim()) {
        formData.append('email', profileData.email);
      }
      if (profileData.phone && profileData.phone.trim()) {
        formData.append('phone', profileData.phone);
      }
      if (profileData.address && profileData.address.trim()) {
        formData.append('address', profileData.address);
      }
      if (profileData.bio && profileData.bio.trim()) {
        formData.append('bio', profileData.bio);
      }
      
      // Append avatar file (required when uploading)
      formData.append('avatar', avatarFile);
      
      // Append role-specific fields
      if ('school' in profileData && profileData.school && profileData.school.trim()) {
        formData.append('school', profileData.school);
      }
      if ('program' in profileData && profileData.program && profileData.program.trim()) {
        formData.append('program', profileData.program);
      }
      if ('year_of_study' in profileData && profileData.year_of_study && profileData.year_of_study.trim()) {
        formData.append('year_of_study', profileData.year_of_study);
      }
      if ('department' in profileData && profileData.department && profileData.department.trim()) {
        formData.append('department', profileData.department);
      }
      if ('organization' in profileData && profileData.organization && profileData.organization.trim()) {
        formData.append('organization', profileData.organization);
      }
      if ('expertise' in profileData && profileData.expertise && profileData.expertise.trim()) {
        formData.append('expertise', profileData.expertise);
      }
      if ('years_exp' in profileData && profileData.years_exp !== undefined && profileData.years_exp !== null) {
        formData.append('years_exp', profileData.years_exp.toString());
      }
      
      // Use fetch directly for FormData (to avoid apiClient's JSON stringification)
      const tokenData = tokenStorage.getTokenData();
      const token = tokenData?.token;
      const fullUrl = endpoint.startsWith('/api/') ? endpoint : `/api${endpoint}`;
      const headers: Record<string, string> = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      // Attach per-tab session id header if available (for consistency with apiClient)
      const sessionId = tokenStorage.getSessionId?.();
      if (sessionId) {
        headers['X-Session-ID'] = sessionId;
      }
      
      // Don't set Content-Type - browser will set it with boundary for multipart/form-data
      
      const fetchResponse = await fetch(fullUrl, {
        method: 'PUT',
        headers,
        body: formData,
        credentials: 'include',
      });
      
      let data;
      try {
        data = await fetchResponse.json();
      } catch (jsonError) {
        data = {
          message: `Server error: ${fetchResponse.status} ${fetchResponse.statusText}`,
          error: 'Invalid JSON response from server'
        };
      }
      
      if (!fetchResponse.ok) {
        return {
          success: false,
          message: data?.message || data?.error || `HTTP ${fetchResponse.status}: ${fetchResponse.statusText}`,
        };
      }
      
      return {
        success: true,
        user: data?.profile || data?.data?.profile,
        message: data?.status || data?.message || 'Profile updated successfully',
      };
    } else {
      // No file upload, use regular JSON request
      const response = await apiClient.put(endpoint, profileData);

      if (!response.success) {
        return {
          success: false,
          message: response.message || 'Failed to update profile',
        };
      }

      return {
        success: true,
        user: response.data?.profile,
        message: response.data?.status || 'Profile updated successfully',
      };
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
};

export const getUserProfileByRole = async (
  userRole: string,
  userId: string
): Promise<ProfileResponse> => {
  try {
    // Determine the correct endpoint based on user role
    const getProfileEndpoint = (role: string) => {
      switch (role) {
        case 'student':
          return '/api/student/profile';
        case 'mentor':
          return '/api/mentor/profile';
        case 'supervisor':
          return '/api/supervisor/profile';
        case 'admin':
          return '/api/admin/profile';
        default:
          throw new Error(`Unsupported user role: ${role}`);
      }
    };

    const endpoint = getProfileEndpoint(userRole);
    
    // Add user_id parameter for all roles
    let url: string;
    if (userRole === 'admin') {
      url = `${endpoint}?user_id=${encodeURIComponent(userId)}`;
    } else {
      // For student/mentor/supervisor, we need to pass the user_id to get the specific user's profile
      url = `${endpoint}?user_id=${encodeURIComponent(userId)}`;
    }
    
    const response = await apiClient.get(url);
    

    if (!response.success) {
      return {
        success: false,
        message: response.message || 'Failed to fetch profile',
      };
    }

    return {
      success: true,
      data: response.data,
      user: response.data?.data?.profile,
    };
  } catch (error) {
    return {
      success: false,
      message: 'Network error occurred',
    };
  }
};