import { apiClient } from './apiClient';
import { tokenStorage } from '../utils/tokenStorage';
import { 
  UsersApiResponse, 
  StudentsApiResponse, 
  SupervisorsApiResponse, 
  MentorsApiResponse,
  User 
} from '../../types/user';

/**
 * Get all users from the admin API
 */
export async function getAllUsers(): Promise<UsersApiResponse> {
  // Check if user is authenticated and has admin role
  const tokenData = tokenStorage.getTokenData();
  if (!tokenData || !tokenData.user) {
    throw new Error('User is not authenticated. Please log in.');
  }
  
  if (tokenData.user.role !== 'admin') {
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
 * Get all students from the admin API
 */
export async function getAllStudents(): Promise<StudentsApiResponse> {
  // Check if user is authenticated and has admin role
  const tokenData = tokenStorage.getTokenData();
  if (!tokenData || !tokenData.user) {
    throw new Error('User is not authenticated. Please log in.');
  }
  
  if (tokenData.user.role !== 'admin') {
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
 * Get all supervisors from the admin API
 */
export async function getAllSupervisors(): Promise<SupervisorsApiResponse> {
  // Check if user is authenticated and has admin role
  const tokenData = tokenStorage.getTokenData();
  if (!tokenData || !tokenData.user) {
    throw new Error('User is not authenticated. Please log in.');
  }
  
  if (tokenData.user.role !== 'admin') {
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
 * Get all mentors from the admin API
 */
export async function getAllMentors(): Promise<MentorsApiResponse> {
  // Check if user is authenticated and has admin role
  const tokenData = tokenStorage.getTokenData();
  if (!tokenData || !tokenData.user) {
    throw new Error('User is not authenticated. Please log in.');
  }
  
  if (tokenData.user.role !== 'admin') {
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
 * Get user profile by ID (legacy function for compatibility)
 */
export async function getUserProfile(userId: string): Promise<User> {
  const response = await apiClient.get<User>(`/api/users/${userId}`);
  
  if (!response.success) {
    throw new Error(response.message || 'Failed to fetch user profile');
  }
  
  return response.data!;
}

/**
 * Assign supervisors to a cohort
 */
async function assignSupervisorsToCohort(
  cohortId: string, 
  supervisorIds: string[]
): Promise<{ success: boolean; message: string }> {
  try {
    // Import the function from cohorts.ts to avoid circular dependency
    const { assignSupervisorsToCohort: assignFromCohorts } = await import('./cohorts');
    return await assignFromCohorts(cohortId, supervisorIds);
  } catch (error) {
    console.error('Error assigning supervisors:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to assign supervisors');
  }
}

/**
 * Remove supervisor from cohort
 */
export async function removeSupervisorFromCohort(
  cohortId: string,
  supervisorId: string
): Promise<{ success: boolean; message: string }> {
  try {
    const response = await apiClient.delete(
      `/api/admin/supervisors/${supervisorId}/cohort/${cohortId}`
    );

    if (!response.success) {
      throw new Error(response.message || 'Failed to remove supervisor');
    }

    return {
      success: true,
      message: 'Supervisor removed successfully'
    };
  } catch (error) {
    console.error('Error removing supervisor:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to remove supervisor');
  }
}

/**
 * Get supervisors assigned to a specific cohort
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
 * Transform API user data to legacy format for compatibility
 */
export function transformUserToLegacyFormat(user: User): any {
  // Add safety checks for undefined/null values
  const safeRole = user.role || 'unknown';
  const safeProfile = user.profile || { first_name: '', last_name: '' };
  
  

  return {
    id: user.user_uuid,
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
