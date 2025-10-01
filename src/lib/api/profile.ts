import { User } from "../../context/AuthContext";
import { apiClient } from './apiClient';

// Base profile data that all users have
export interface BaseProfileData {
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  bio: string;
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

export const updateUserProfile = async (
  userId: string,
  profileData: ProfileUpdateData,
  userRole: string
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
  } catch (error) {
    console.error('Error updating profile:', error);
    return {
      success: false,
      message: 'Network error occurred',
    };
  }
};

export const getUserProfile = async (
  userRole: string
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
    const response = await apiClient.get(endpoint);
    
    console.log('API Client response:', response);
    console.log('API Client data:', response.data);
    console.log('API Client data.profile:', response.data?.profile);
    console.log('API Client data.data.profile:', response.data?.data?.profile);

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
    console.error('Error fetching profile:', error);
    return {
      success: false,
      message: 'Network error occurred',
    };
  }
};
