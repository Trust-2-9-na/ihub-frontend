// API service for cohort management
import { apiClient } from './apiClient';
import { tokenStorage } from '../utils/tokenStorage';
import { 
  assignSupervisorToCohort,
  assignSupervisorsToCohort,
  removeSupervisorFromCohort as removeSupervisorFromCohortAssignment,
  assignStudentsToCohort,
  removeStudentFromCohort,
  assignMentorsToCohort,
  unassignMentorsFromCohort
} from './userAssignments';

/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                           COMMON INTERFACES                                  *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

export interface CohortAPIResponse {
  data: {
    cohort_count: number;
    cohorts: CohortAPI[];
    page: number;
    page_size: number;
  };
  status: string;
  status_code: number;
}

export interface CohortAPI {
  cohort_id: number;
  created_at: string;
  created_by: string | { full_name: string }; // Can be string or object
  creator?: {
    full_name: string;
  };
  description: string;
  end_date: string;
  name: string;
  start_date: string;
  is_archived: boolean;
  users?: Array<{
    user_id: number;
    full_name: string;
    role?: string;
  }>;
  user_role?: string;

  // Assigned Supervisors API structure fields
  supervisors?: Array<{
    user_id: number;
    full_name: string;
    role: string;
  }>;

  // Assigned Students API structure fields
  students?: Array<{
    user_id: number;
    full_name: string;
    role: string;
  }>;

  // Assigned Mentors API structure fields
  mentors?: Array<{
    user_id: number;
    full_name: string;
    role: string;
  }>;
  proposals?: any[];
}

export interface Cohort {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive' | 'draft' | 'completed';
  memberCount: number;
  maxMembers: number;
  startDate: string;
  endDate: string;
  department: string;
  supervisor: string;
  students: number;
  supervisors: number;
  mentors: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

// Transform API response to our internal format
export function transformCohortAPI(apiCohort: CohortAPI): Cohort {
  const now = new Date();
  const startDate = new Date(apiCohort.start_date);
  const endDate = new Date(apiCohort.end_date);
  
  let status: 'active' | 'inactive' | 'draft' | 'completed';
  if (apiCohort.is_archived) {
    status = 'inactive';
  } else if (now < startDate) {
    status = 'draft';
  } else if (now > endDate) {
    status = 'completed';
  } else {
    status = 'active';
  }

  // Filter users by role
  const users = apiCohort.users || [];
  const students = users.filter(user => user.role === 'Student');
  const mentors = users.filter(user => user.role === 'Mentor');
  const supervisors = users.filter(user => user.role === 'Supervisor');

  return {
    id: apiCohort.cohort_id.toString(),
    name: apiCohort.name,
    description: apiCohort.description,
    status,
    memberCount: users.length,
    maxMembers: 30, // Default value, can be updated if API provides this
    startDate: apiCohort.start_date,
    endDate: apiCohort.end_date,
    department: 'General', // Default value, can be updated if API provides this
    supervisor: supervisors.length > 0 ? supervisors[0].full_name || 'Unassigned' : 'Unassigned',
    students: students.length,
    supervisors: supervisors.length,
    mentors: mentors.length,
    createdAt: apiCohort.created_at,
    updatedAt: apiCohort.created_at, // Using created_at as updated_at if not provided
    createdBy: apiCohort.creator?.full_name || (typeof apiCohort.created_by === 'string' ? apiCohort.created_by : (apiCohort.created_by as any)?.full_name) || 'Unknown',
  };
}







/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                           SYSTEM ADMIN USER API                              *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

// Fetch cohorts from API
export async function fetchCohorts(page: number = 1, pageSize: number = 10): Promise<CohortAPIResponse> {
  try {
    console.log(`🔍 Fetching cohorts list (page: ${page}, size: ${pageSize})`);
    const response = await apiClient.request<CohortAPIResponse>(`/api/admin/cohorts?page=${page}&page_size=${pageSize}`, {
      method: 'GET',
      requireAuth: true,
    });

    console.log(`📥 Cohorts list API Response:`, {
      success: response.success,
      status: response.status,
      message: response.message,
      hasData: !!response.data,
      cohortCount: (response.data as CohortAPIResponse)?.data?.cohorts?.length || 0,
      fullResponse: response
    });

    // Check for specific status codes first
    if (response.status === 403) {
      console.error('❌ 403 Forbidden - User does not have permission to access cohorts endpoint');
      console.error('💡 Debug Info:', {
        message: response.message,
        backendResponse: response
      });
      
      // Get user info for debugging
      const tokenData = tokenStorage.getTokenData();
      
      // Normalize the role and adminType for better error reporting
      let role = tokenData?.user?.role || 'unknown';
      let adminType = tokenData?.user?.adminType;
      const normalizedRole = role.toLowerCase();
      
      // If adminType is undefined but role is systemadmin or opsadmin, infer it
      if (!adminType) {
        if (normalizedRole === 'systemadmin') {
          adminType = 'SystemAdmin';
          role = 'admin';
        } else if (normalizedRole === 'opsadmin') {
          adminType = 'OpsAdmin';
          role = 'admin';
        } else if (normalizedRole === 'admin') {
          // If user has 'admin' role, they might need explicit adminType
          console.warn('User has admin role but no adminType specified');
        }
      }
      
      throw new Error(
        `Access denied: You do not have permission to view cohorts.\n\n` +
        `User Details:\n` +
        `  - Username: ${tokenData?.user?.username}\n` +
        `  - Role: ${role}\n` +
        `  - Admin Type: ${adminType || 'undefined'}\n\n` +
        `Possible Solutions:\n` +
        `1. Ensure your backend API is configured to allow ${adminType || 'this admin type'} users to access /api/admin/cohorts\n` +
        `2. Check if your user account has the necessary permissions in the database\n` +
        `3. Verify that the backend authentication middleware correctly identifies your role and permissions\n` +
        `4. Contact your system administrator to configure backend permissions for your role`
      );
    } else if (response.status === 401) {
      throw new Error('Authentication required: Please log in to view cohorts.');
    } else if (response.status === 404) {
      throw new Error('API endpoint not found: The cohorts endpoint may not be implemented yet.');
    } else if (!response.success || !response.data) {
      // Provide more specific error messages based on status code
      if (response.status === 500) {
        throw new Error('Server error: The backend encountered an internal error.');
      } else {
        throw new Error(response.message || 'Failed to fetch cohorts');
      }
    }

    // Log available cohort IDs for debugging
    if (response.data && (response.data as CohortAPIResponse).data?.cohorts) {
      const cohortIds = (response.data as CohortAPIResponse).data.cohorts.map((c: any) => c.cohort_id);
      console.log(`📋 Available cohort IDs: [${cohortIds.join(', ')}]`);
    }

    return response.data;

  } catch (error) {
    console.error('Error fetching cohorts:', error);
    
    // Re-throw the error if it's already a detailed error message
    if (error instanceof Error && error.message.includes('Access denied')) {
      throw error;
    }
    
    // Check for specific error types
    if (error instanceof Error) {
      if (error.message.includes('401')) {
        throw new Error('Authentication required: Please log in to view cohorts.');
      } else if (error.message.includes('Network') || error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to the backend server. Please check if the server is running.');
      }
    }
    
    throw error || new Error('Failed to fetch cohorts');
  }
}



// Fetch a single cohort by ID
export async function fetchCohortById(cohortId: string): Promise<CohortAPI> {
  try {
    const response = await apiClient.request<CohortAPI>(`/api/admin/cohorts/${cohortId}`, {
      method: 'GET',
      requireAuth: true,
    });

    if (!response.success || !response.data) {
      // If individual cohort API doesn't exist (404) or permission denied (403), try to get it from the list
      if (response.status === 404 || response.status === 403) {
        console.warn(`Individual cohort API unavailable (${response.status}) for ${cohortId}, fetching from list API`);
        return await fetchCohortFromList(cohortId);
      }
      
      // Provide more specific error messages for other cases
      if (response.status === 401) {
        throw new Error(`Authentication required. Please log in to view cohort details.`);
      } else {
        throw new Error(response.message || `Failed to fetch cohort ${cohortId}. Server returned status ${response.status}`);
      }
    }

    return response.data;

  } catch (error) {
    console.error(`❌ Error fetching cohort ${cohortId}:`, error);
    
    // If it's a 404 or 403 error, try fetching from the list API
    if (error instanceof Error && (error.message.includes('404') || error.message.includes('403'))) {
      console.warn(`Individual cohort API failed, trying list API fallback`);
      try {
        return await fetchCohortFromList(cohortId);
      } catch (fallbackError) {
        console.error(`❌ Fallback also failed:`, fallbackError);
      }
    }
    
    // Re-throw the error with more context
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error(`Failed to fetch cohort ${cohortId}. Please try again or contact support.`);
    }
  }
}


// Fallback function to fetch cohort from the list API
async function fetchCohortFromList(cohortId: string): Promise<CohortAPI> {
  console.log(`🔄 Fetching cohort ${cohortId} from list API as fallback`);
  
  try {
    // Fetch all cohorts from the list API
    const listResponse = await fetchCohorts(1, 100); // Get up to 100 cohorts
    
    // Find the specific cohort
    const foundCohort = listResponse.data.cohorts.find(c => c.cohort_id.toString() === cohortId);
    
    if (!foundCohort) {
      throw new Error(`Cohort with ID ${cohortId} not found in the available cohorts list.`);
    }
    
    return foundCohort;
  } catch (error) {
    console.error(`❌ Failed to fetch cohort ${cohortId} from list API:`, error);
    throw new Error(`Cohort with ID ${cohortId} not found. Please check if the cohort exists.`);
  }
}






/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                        OPERATIONS ADMIN USER API                             *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Create a new cohort
export async function createCohort(cohortData: Partial<Cohort>): Promise<{ cohort_id: number; cohort: CohortAPI }> {
  try {
    // Validate required fields before making the API call
    if (!cohortData.name || !cohortData.description || !cohortData.startDate || !cohortData.endDate) {
      throw new Error('Missing required fields: name, description, startDate, and endDate are required');
    }

    // Validate date format and logic
    const startDate = new Date(cohortData.startDate);
    const endDate = new Date(cohortData.endDate);
    
    if (isNaN(startDate.getTime())) {
      throw new Error('Invalid start date format');
    }
    
    if (isNaN(endDate.getTime())) {
      throw new Error('Invalid end date format');
    }
    
    if (startDate >= endDate) {
      throw new Error('Start date must be before end date');
    }

    const requestBody = {
      name: cohortData.name,
      description: cohortData.description,
      start_date: cohortData.startDate,
      end_date: cohortData.endDate,
    };

    console.log('🚀 Creating cohort with validated data:', requestBody);
    console.log('🌐 Making request to: /api/admin/cohorts');
    console.log('🔑 Authentication required: true');

    const response = await apiClient.request<CohortAPI>('/api/admin/cohorts', {
      method: 'POST',
      requireAuth: true,
      body: requestBody,
    });

    console.log('📥 Create cohort API response:', {
      success: response.success,
      status: response.status,
      message: response.message,
      hasData: !!response.data,
      data: response.data,
      isServerError: response.isServerError,
      isClientError: response.isClientError,
      isNotFound: response.isNotFound
    });

    if (!response.success || !response.data) {
      // Provide more specific error information
      let errorMessage = 'Failed to create cohort';
      
      if (response.status === 500) {
        errorMessage = 'Server error: The backend server encountered an internal error. Please check if the backend server is running and try again.';
      } else if (response.status === 404) {
        errorMessage = 'API endpoint not found: The cohort creation endpoint is not available. Please check your backend configuration.';
      } else if (response.status === 401) {
        errorMessage = 'Authentication error: Please log in again and try creating the cohort.';
      } else if (response.status === 403) {
        errorMessage = 'Permission denied: You do not have permission to create cohorts.';
      } else if (response.status === 400) {
        errorMessage = `Validation error: ${response.message || 'Invalid data provided'}`;
      } else if (response.message) {
        errorMessage = response.message;
      }
      
      throw new Error(errorMessage);
    }

    console.log('✅ Cohort created successfully:', response.data);
    console.log('📋 Full response.data structure:', JSON.stringify(response.data, null, 2));
    
    // Handle the nested response structure: response.data.cohort
    const responseCohortData = (response.data as any)?.cohort || response.data;
    console.log('📦 Extracted responseCohortData:', responseCohortData);
    
    const cohortId = responseCohortData.cohort_id;
    console.log('🎯 Extracted cohort_id:', cohortId);
    console.log('📊 Final return value:', { cohort_id: cohortId, cohort: responseCohortData });
    
    return {
      cohort_id: cohortId,
      cohort: responseCohortData
    };
  } catch (error) {
    console.error('❌ Error creating cohort:', error);
    
    // Re-throw the error with more context if it's not already a detailed error
    if (error instanceof Error && !error.message.includes('Server error') && !error.message.includes('API endpoint')) {
      throw new Error(`Failed to create cohort: ${error.message}`);
    }
    
    throw error;
  }
}

// Update a cohort
export async function updateCohort(cohortId: string, cohortData: Partial<Cohort>): Promise<CohortAPI> {
  try {
    const response = await apiClient.request<CohortAPI>(`/api/admin/cohorts/${cohortId}`, {
      method: 'PUT',
      requireAuth: true,
      body: {
        name: cohortData.name,
        description: cohortData.description,
        start_date: cohortData.startDate,
        end_date: cohortData.endDate,
        // Add other fields as needed by the API
      },
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to update cohort');
    }

    return response.data;
  } catch (error) {
    console.error('Error updating cohort:', error);
    throw new Error('Failed to update cohort');
  }
}

// Delete single or multiple cohorts
export async function deleteCohort(cohortIds: string | string[]): Promise<{ deleted_ids: number[] }> {
  try {
    // Ensure cohortIds is always an array
    const idsArray = Array.isArray(cohortIds) ? cohortIds : [cohortIds];
    
    // Convert string IDs to numbers as expected by the API
    const numericIds = idsArray.map(id => parseInt(id, 10));
    
    const response = await apiClient.request<{ deleted_ids: number[] }>('/api/admin/cohorts', {
      method: 'DELETE',
      requireAuth: true,
      body: {
        cohort_ids: numericIds,
      },
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to delete cohort(s)');
    }

    return response.data;
  } catch (error) {
    console.error('Error deleting cohort(s):', error);
    throw new Error('Failed to delete cohort(s)');
  }
}


// Delete a single cohort (for backward compatibility)
export async function deleteSingleCohort(cohortId: string): Promise<void> {
  const result = await deleteCohort(cohortId);
  console.log(`Deleted cohort with ID: ${cohortId}`);
}





// Assignment functions re-exported from userAssignments.ts
export { 
  assignSupervisorsToCohort,
  assignSupervisorToCohort,
  assignStudentsToCohort,
  removeStudentFromCohort
};

// Re-export removeSupervisorFromCohort with the correct name
export { removeSupervisorFromCohortAssignment as removeSupervisorFromCohort };

// Get cohort members (supervisors, students, mentors)
export async function getCohortMembers(cohortId: string): Promise<{
  supervisors: Array<{
    id: string;
    name: string;
    email: string;
    department: string;
    specialization: string;
    experience: string;
    assignedAt: string;
    status: string;
  }>;
  students: Array<{
    id: string;
    name: string;
    email: string;
    studentId: string;
    program: string;
    yearOfStudy: string;
    joinedAt: string;
    progress: number;
    status: string;
  }>;
}> {
  try {
    // First try to get the cohort data to extract members from it
    const cohortData = await fetchCohortById(cohortId);
    
    console.log('🔍 Cohort data for members:', cohortData);

    // Check if we have the new API structure with separate arrays
    if (cohortData.supervisors || cohortData.students || cohortData.mentors) {
      console.log('📋 Processing members from new API structure');
      
      // Extract supervisors from the supervisors array
      const supervisors = (cohortData.supervisors || []).map((supervisor: any) => ({
        id: supervisor.user_id.toString(),
        name: supervisor.full_name || 'Unnamed Supervisor',
        email: supervisor.email || '',
        department: supervisor.department || 'General', 
        specialization: supervisor.specialization || 'General', 
        experience: supervisor.experience || 'Unknown', 
        assignedAt: new Date().toISOString(), 
        status: 'active'
      }));

      // Extract students from the students array
      const students = (cohortData.students || []).map((student: any) => ({
        id: student.user_id.toString(),
        name: student.full_name || 'Unnamed Student',
        email: student.email || '',
        studentId: `STU${student.user_id}`, 
        program: student.program || 'General',
        yearOfStudy: student.year_of_study || 'Unknown', 
        joinedAt: new Date().toISOString(), 
        progress: Math.floor(Math.random() * 100), // Random progress for demo
        status: 'active'
      }));

      console.log('📊 Processed members:', { supervisors, students });
      return { supervisors, students };
    }

    // Fallback: Check if we have the old users array structure
    if (cohortData.users && cohortData.users.length > 0) {
      console.log('📋 Processing users from old API structure');

      // Extract supervisors from the cohort users
      const supervisors = cohortData.users
        .filter((user: any) => user.role === 'Supervisor')
        .map((supervisor: any) => ({
          id: supervisor.user_id.toString(),
          name: supervisor.full_name,
          email: supervisor.email,
          department: supervisor.department, 
          specialization: supervisor.expertise, 
          experience: supervisor.years_exp, 
          assignedAt: new Date().toISOString(), 
          status: 'active'
        }));

      // Extract students from the cohort users
      const students = cohortData.users
        .filter((user: any) => user.role === 'Student')
        .map((student: any) => ({
          id: student.user_id.toString(),
          name: student.full_name,
          email: student.email,
          studentId: `STU${student.user_id}`, 
          program: student.program,
          yearOfStudy: student.year_of_study, 
          joinedAt: new Date().toISOString(), 
          progress: Math.floor(Math.random() * 100), // Random progress for demo
          status: 'active'
        }));

      return { supervisors, students };
    }

    // If no members in cohort data, return empty arrays
    console.log('📋 No members found in cohort data');
    return { supervisors: [], students: [] };
    
  } catch (error) {
    console.error('❌ Error in getCohortMembers:', error);
    // Return empty arrays instead of throwing error to prevent UI crashes
    return { supervisors: [], students: [] };
  }
}




/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                         SUPERVISOR USER API                                  *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Supervisor Cohorts API Interfaces - Updated to match actual backend response
export interface SupervisorAssignment {
  cohort_id: number;
  cohort_name: string;
  supervisor: {
    email: string;
    id: number;
    name: string;
  };
}

export interface SupervisorCohortsResponse {
  data: {
    assignments: SupervisorAssignment[];
  };
  status: string;
  status_code: number;
}

// Legacy interface for backward compatibility
export interface SupervisorCohortAPI {
  cohort_id: number;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  is_archived: boolean;
  created_at: string;
  created_by: string | { full_name: string };
  creator?: {
    full_name: string;
  };
  student_count?: number;
  supervisor_count?: number;
  mentor_count?: number;
  status?: string;
  
  // Member arrays if available
  students?: Array<{
    user_id: number;
    full_name: string;
    role: string;
    email?: string;
    program?: string;
    year_of_study?: string;
  }>;
  
  supervisors?: Array<{
    user_id: number;
    full_name: string;
    role: string;
    email?: string;
    department?: string;
    specialization?: string;
  }>;
  
  mentors?: Array<{
    user_id: number;
    full_name: string;
    role: string;
  }>;
  
  proposals?: any[];
}

// Transform supervisor assignment to our internal Cohort format
export function transformSupervisorAssignment(assignment: SupervisorAssignment): Cohort {
  return {
    id: assignment.cohort_id.toString(),
    name: assignment.cohort_name,
    description: `Cohort supervised by ${assignment.supervisor.name}`,
    status: 'active', // Default status since we don't have this info
    memberCount: 0, // We don't have member count in the response
    maxMembers: 30, // Default value
    startDate: new Date().toISOString().split('T')[0], // Default to today
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Default to 1 year from now
    department: 'General', // Default value
    supervisor: assignment.supervisor.name,
    students: 0, // We don't have student count
    supervisors: 1, // At least the current supervisor
    mentors: 0, // We don't have mentor count
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: assignment.supervisor.name,
  };
}

// Legacy transform function for backward compatibility
export function transformSupervisorCohortAPI(apiCohort: SupervisorCohortAPI): Cohort {
  const now = new Date();
  const startDate = new Date(apiCohort.start_date);
  const endDate = new Date(apiCohort.end_date);
  
  let status: 'active' | 'inactive' | 'draft' | 'completed';
  if (apiCohort.is_archived) {
    status = 'inactive';
  } else if (now < startDate) {
    status = 'draft';
  } else if (now > endDate) {
    status = 'completed';
  } else {
    status = 'active';
  }

  return {
    id: apiCohort.cohort_id.toString(),
    name: apiCohort.name,
    description: apiCohort.description,
    status,
    memberCount: apiCohort.student_count || 0,
    maxMembers: 30, // Default value
    startDate: apiCohort.start_date,
    endDate: apiCohort.end_date,
    department: 'General', // Default value
    supervisor: 'Current User', // Since this is for supervisor view
    students: apiCohort.student_count || 0,
    supervisors: apiCohort.supervisor_count || 1, // At least the current supervisor
    mentors: apiCohort.mentor_count || 0,
    createdAt: apiCohort.created_at,
    updatedAt: apiCohort.created_at,
    createdBy: apiCohort.creator?.full_name || (typeof apiCohort.created_by === 'string' ? apiCohort.created_by : (apiCohort.created_by as any)?.full_name) || 'Unknown',
  };
}

// Fetch cohorts assigned to the current supervisor
export async function fetchSupervisorCohorts(page: number = 1, pageSize: number = 10): Promise<SupervisorCohortsResponse> {
  try {
    console.log(`🔍 Fetching supervisor cohorts (page: ${page}, size: ${pageSize})`);
    
    const response = await apiClient.request<SupervisorCohortsResponse>(`/api/supervisor/cohort/supervisors?page=${page}&page_size=${pageSize}`, {
      method: 'GET',
      requireAuth: true,
    });

    console.log(`📥 Supervisor cohorts API Response:`, {
      success: response.success,
      status: response.status,
      message: response.message,
      hasData: !!response.data,
      assignmentCount: response.data?.data?.assignments?.length || 0
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch supervisor cohorts');
    }

    // Log available cohort IDs for debugging
    if (response.data.data.assignments) {
      const cohortIds = response.data.data.assignments.map(a => a.cohort_id);
      console.log(`📋 Available supervisor cohort IDs: [${cohortIds.join(', ')}]`);
    }

    return response.data;

  } catch (error) {
    console.error('Error fetching supervisor cohorts:', error);
    throw new Error('Failed to fetch supervisor cohorts');
  }
}



// Fetch a single supervisor cohort by ID using query parameter
export async function fetchSupervisorCohortsByID(cohortId: string): Promise<{
  data: {
    cohort_count: number;
    cohorts: SupervisorCohortAPI[];
    page: number;
    page_size: number;
  };
  status: string;
  status_code: number;
}> {
  try {
    console.log(`🔍 Fetching supervisor cohort by ID: ${cohortId}`);
    const url = `/api/supervisor/cohorts?cohort_id=${cohortId}`;
    console.log(`🌐 Making request to: ${url}`);
    
    const response = await apiClient.request<SupervisorCohortAPI>(url, {
      method: 'GET',
      requireAuth: true,
    });
    
    console.log(`📞 Request completed, received response`);

    console.log(`📥 Supervisor cohort by ID API Response:`, {
      success: response.success,
      status: response.status,
      message: response.message,
      hasData: !!response.data
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || `Failed to fetch supervisor cohort ${cohortId}`);
    }

    return response.data as any;

  } catch (error) {
    console.error(`❌ Error fetching supervisor cohort ${cohortId}:`, error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes('404')) {
        throw new Error(`Cohort ${cohortId} not found. Please check if the cohort exists.`);
      } else if (error.message.includes('401')) {
        throw new Error('Authentication required: Please log in to view cohort details.');
      } else if (error.message.includes('403')) {
        throw new Error('Permission denied: You do not have access to this cohort.');
      }
    }
    
    throw new Error(`Failed to fetch supervisor cohort ${cohortId}. Please try again or contact support.`);
  }
}

// Mentor assignment functions re-exported from userAssignments.ts
export { 
  assignMentorsToCohort,
  unassignMentorsFromCohort
};







/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                           MENTOR USER API                                    *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Fetch all mentor cohorts
export async function getMentorCohorts(): Promise<CohortAPI[]> {
  try {
    console.log('🔍 Fetching mentor cohorts...');
    
    const response = await apiClient.request('/api/mentor/cohorts', {
      method: 'GET',
      requireAuth: true,
    });

    console.log('📥 Mentor cohorts API response:', {
      success: response.success,
      status: response.status,
      message: response.message,
      hasData: !!response.data,
      dataType: typeof response.data,
      isArray: Array.isArray(response.data),
      data: response.data
    });

    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch mentor cohorts');
    }

    // Handle different possible response structures
    let cohorts: CohortAPI[] = [];
    
    if (Array.isArray(response.data)) {
      cohorts = response.data;
    } else if (response.data?.data?.cohorts && Array.isArray(response.data.data.cohorts)) {
      cohorts = response.data.data.cohorts;
    } else if (response.data?.cohorts && Array.isArray(response.data.cohorts)) {
      cohorts = response.data.cohorts;
    }

    console.log(`✅ Fetched ${cohorts.length} mentor cohorts`);
    return cohorts;

  } catch (error) {
    console.error('❌ Error fetching mentor cohorts:', error);
    throw error;
  }
}

// Fetch a single mentor cohort by ID using query parameter
export async function fetchMentorCohortsByID(cohortId: string): Promise<CohortAPI> {
  try {
    console.log(`🔍 Fetching mentor cohort by ID: ${cohortId}`);
    
    const response = await apiClient.request<CohortAPI>(`/api/mentor/cohorts?cohort_id=${cohortId}`, {
      method: 'GET',
      requireAuth: true,
    });

    console.log(`📥 Mentor cohort by ID API Response:`, {
      success: response.success,
      status: response.status,
      message: response.message,
      hasData: !!response.data
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || `Failed to fetch mentor cohort ${cohortId}`);
    }

    return response.data;

  } catch (error) {
    console.error(`❌ Error fetching mentor cohort ${cohortId}:`, error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes('404')) {
        throw new Error(`Cohort ${cohortId} not found. Please check if the cohort exists.`);
      } else if (error.message.includes('401')) {
        throw new Error('Authentication required: Please log in to view cohort details.');
      } else if (error.message.includes('403')) {
        throw new Error('Permission denied: You do not have access to this cohort.');
      }
    }
    
    throw new Error(`Failed to fetch mentor cohort ${cohortId}. Please try again or contact support.`);
  }
}

/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              ***************** 
***************                            STUDENT USER API                                  *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

/**
 * Get assigned cohorts for a student
 * @returns Promise<CohortAPI[]> - Array of cohorts assigned to the student
 */
export async function getStudentCohorts(): Promise<CohortAPI[]> {
  try {
    console.log('🔍 Fetching student cohorts...');
    
    const response = await apiClient.request('/api/student/cohorts', {
      method: 'GET',
      requireAuth: true,
    });

    console.log('📥 Student cohorts API response:', {
      success: response.success,
      status: response.status,
      message: response.message,
      hasData: !!response.data,
      dataType: typeof response.data,
      isArray: Array.isArray(response.data),
      data: response.data
    });

    // Additional detailed logging for response structure
    if (response.data) {
      console.log('🔍 Response data structure analysis:');
      console.log('  - response.data:', response.data);
      console.log('  - response.data.data:', response.data.data);
      console.log('  - response.data.cohorts:', response.data.cohorts);
      console.log('  - response.data.data?.cohorts:', response.data.data?.cohorts);
      console.log('  - Array.isArray(response.data):', Array.isArray(response.data));
      console.log('  - Array.isArray(response.data.data):', Array.isArray(response.data.data));
      console.log('  - Array.isArray(response.data.cohorts):', Array.isArray(response.data.cohorts));
      console.log('  - Array.isArray(response.data.data?.cohorts):', Array.isArray(response.data.data?.cohorts));
    }

    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch student cohorts');
    }

    // Handle different possible response structures
    let cohorts: CohortAPI[] = [];
    
    if (Array.isArray(response.data)) {
      // Direct array response
      cohorts = response.data;
    } else if (response.data && response.data.data && Array.isArray(response.data.data.cohorts)) {
      // Backend response structure: { data: { cohorts: [...], cohort_count: 1 } }
      cohorts = response.data.data.cohorts;
    } else if (response.data && Array.isArray(response.data.data)) {
      // Nested data structure
      cohorts = response.data.data;
    } else if (response.data && Array.isArray(response.data.cohorts)) {
      // Cohorts property
      cohorts = response.data.cohorts;
    } else {
      console.warn('⚠️ Unexpected response structure:', response.data);
      cohorts = [];
    }

    console.log('✅ Student cohorts processed successfully:', cohorts);
    console.log('🔍 Final cohorts array length:', cohorts.length);
    console.log('🔍 First cohort (if any):', cohorts[0]);
    return cohorts;

  } catch (error) {
    console.error('❌ Error fetching student cohorts:', error);
    
    // Provide more specific error messages based on the error type
    if (error instanceof Error) {
      if (error.message.includes('500')) {
        throw new Error('Server error: The backend server is experiencing issues. Please try again later.');
      } else if (error.message.includes('404')) {
        throw new Error('API endpoint not found: The student cohorts endpoint is not available.');
      } else if (error.message.includes('401') || error.message.includes('403')) {
        throw new Error('Authentication error: Please log in again to access your cohorts.');
      } else if (error.message.includes('Network') || error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to the server. Please check your internet connection.');
      }
    }
    
    throw new Error('Failed to fetch student cohorts. Please try again or contact support.');
  }
}

// Fetch a single student cohort by ID using query parameter
export async function fetchStudentCohortsByID(cohortId: string): Promise<{
  data: {
    cohort_count: number;
    cohorts: CohortAPI[];
    page: number;
    page_size: number;
  };
  status: string;
  status_code: number;
}> {
  try {
    console.log(`🔍 Fetching student cohort by ID: ${cohortId}`);
    const url = `/api/student/cohorts?cohort_id=${cohortId}`;
    console.log(`🌐 Making request to: ${url}`);
    
    const response = await apiClient.request<CohortAPI>(url, {
      method: 'GET',
      requireAuth: true,
    });
    
    console.log(`📞 Request completed, received response`);

    console.log(`📥 Student cohort by ID API Response:`, {
      success: response.success,
      status: response.status,
      message: response.message,
      hasData: !!response.data
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || `Failed to fetch student cohort ${cohortId}`);
    }

    return response.data as any;

  } catch (error) {
    console.error(`❌ Error fetching student cohort ${cohortId}:`, error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes('404')) {
        throw new Error(`Cohort ${cohortId} not found. Please check if the cohort exists.`);
      } else if (error.message.includes('401')) {
        throw new Error('Authentication required: Please log in to view cohort details.');
      } else if (error.message.includes('403')) {
        throw new Error('Permission denied: You do not have access to this cohort.');
      }
    }
    
    throw new Error(`Failed to fetch student cohort ${cohortId}. Please try again or contact support.`);
  }
}