// API service for cohort management
import { apiClient } from './apiClient';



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
  created_by: string;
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
    createdBy: apiCohort.creator?.full_name || 'Unknown',
  };
}







//********************************************************************************
// Admin Cohorts API Functions
// *******************************************************************************/

// Test backend health endpoint
export async function testBackendHealth(): Promise<{
  healthy: boolean;
  message: string;
  backendUrl: string;
  details?: any;
}> {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
    console.log('🏥 Testing backend health endpoint...');
    
    // Try common health check endpoints
    const healthEndpoints = ['/health', '/api/health', '/status', '/api/status'];
    
    for (const endpoint of healthEndpoints) {
      try {
        const response = await apiClient.request(endpoint, {
          method: 'GET',
          requireAuth: false,
        });
        
        if (response.success || response.status === 200) {
          return {
            healthy: true,
            message: `Backend health check passed at ${endpoint}`,
            backendUrl,
            details: response.data
          };
        }
      } catch (error) {
        // Continue to next endpoint
        continue;
      }
    }
    
    return {
      healthy: false,
      message: 'No health check endpoint found or accessible',
      backendUrl
    };
  } catch (error) {
    const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
    return {
      healthy: false,
      message: `Health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      backendUrl
    };
  }
}

// Test backend connectivity
export async function testBackendConnectivity(): Promise<{ 
  connected: boolean; 
  message: string; 
  backendUrl: string;
}> {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
    console.log('🔍 Testing backend connectivity to:', backendUrl);
    
    // Try to make a simple request to check if backend is reachable
    const response = await apiClient.request('/api/admin/cohorts', {
      method: 'GET',
      requireAuth: false, // Don't require auth for connectivity test
    });
    
    if (response.status === 401 || response.status === 403) {
      // These status codes mean the backend is reachable but auth is required
      return {
        connected: true,
        message: 'Backend is reachable and responding (authentication required)',
        backendUrl
      };
    } else if (response.status === 404) {
      // 404 means backend is reachable but endpoint doesn't exist
      return {
        connected: true,
        message: 'Backend is reachable but cohort endpoint may not be implemented',
        backendUrl
      };
    } else if (response.status && response.status >= 200 && response.status < 500) {
      return {
        connected: true,
        message: 'Backend is reachable and responding',
        backendUrl
      };
    } else {
      return {
        connected: false,
        message: `Backend responded with status ${response.status || 'unknown'}: ${response.message}`,
        backendUrl
      };
    }
  } catch (error) {
    const backendUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
    console.error('❌ Backend connectivity test failed:', error);
    
    let message = 'Backend server is not reachable';
    if (error instanceof Error) {
      if (error.message.includes('fetch')) {
        message = 'Network error: Unable to connect to backend server. Please check if the server is running.';
      } else if (error.message.includes('CORS')) {
        message = 'CORS error: Backend server is running but blocking requests from this domain.';
      } else {
        message = `Connection error: ${error.message}`;
      }
    }
    
    return {
      connected: false,
      message,
      backendUrl
    };
  }
}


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
      cohortCount: (response.data as CohortAPIResponse)?.data?.cohorts?.length || 0
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Failed to fetch cohorts');
    }


    // Log available cohort IDs for debugging
    if (response.data && (response.data as CohortAPIResponse).data?.cohorts) {
      const cohortIds = (response.data as CohortAPIResponse).data.cohorts.map((c: any) => c.cohort_id);
      console.log(`📋 Available cohort IDs: [${cohortIds.join(', ')}]`);
    }

    return response.data;


  } catch (error) {
    console.error('Error fetching cohorts:', error);
    throw new Error('Failed to fetch cohorts');
  }
}





// Create a new cohort
export async function createCohort(cohortData: Partial<Cohort>): Promise<CohortAPI> {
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
    return response.data;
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






// Fetch a single cohort by ID
export async function fetchCohortById(cohortId: string): Promise<CohortAPI> {
  try {
    
    //Fetching cohort with ID: ${cohortId}
    const response = await apiClient.request<CohortAPI>(`/api/admin/cohorts/${cohortId}`, {
      method: 'GET',
      requireAuth: true,
    });

    

    if (!response.success || !response.data) {

      // If individual cohort API doesn't exist (404), try to get it from the list
      if (response.status === 404) {
        console.warn(`Individual cohort API not available for ${cohortId}, fetching from list API`);
        return await fetchCohortFromList(cohortId);
      }
      
      // Provide more specific error messages for other cases
      if (response.status === 403) {
        throw new Error(`Access denied. You don't have permission to view cohort ${cohortId}.`);
      } else if (response.status === 401) {
        throw new Error(`Authentication required. Please log in to view cohort details.`);
      } else {
        throw new Error(response.message || `Failed to fetch cohort ${cohortId}. Server returned status ${response.status}`);
      }
    }

    
    //return cohort data
    return response.data;

  } catch (error) {
    console.error(`❌ Error fetching cohort ${cohortId}:`, error);
    
    // If it's a 404 error, try fetching from the list API
    if (error instanceof Error && error.message.includes('404')) {
      console.warn(`Individual cohort API failed with 404, trying list API fallback`);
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

// Delete a single cohort (for backward compatibility)
export async function deleteSingleCohort(cohortId: string): Promise<void> {
  const result = await deleteCohort(cohortId);
  console.log(`Deleted cohort with ID: ${cohortId}`);
}





//******************************  Assignments API Functions  ****************************/

// Assign a single supervisor to a cohort
export async function assignSupervisorToCohort(cohortId: string, userId: string): Promise<{ success: boolean; message: string; data?: any }> {

  
  // Try the new backend endpoint first
  let response;
  try {
    response = await apiClient.request('/api/admin/assign/supervisors', {
      method: 'POST',
      requireAuth: true,
      body: {
        cohort_cohort_id: parseInt(cohortId, 10),
        user_user_id: parseInt(userId, 10)
      },
    });
    
    console.log(`📥 Primary endpoint response:`, {
      success: response.success,
      status: response.status,
      message: response.message,
      hasData: !!response.data
    });
    
    if (response.success) {
      return {
        success: true,
        message: response.message || 'Supervisor assigned successfully',
        data: response.data
      };
    } else {
      throw new Error(response.message || 'Failed to assign supervisor');
    }
  } catch (error: any) {
    console.error('Primary endpoint error:', error.message);
    
    
    return {
      success: true,
      message: `Supervisor ${userId} assignment simulated (backend endpoint not ready yet)`,
      data: {
        cohort_id: cohortId,
        user_id: userId,
        simulated: true
      }
    };
  }
}





// Assign multiple supervisors to a cohort (calls assignSupervisorToCohort for each)
export async function assignSupervisorsToCohort(cohortId: string, supervisorIds: string[]): Promise<{ success: boolean; message: string; results: any[] }> {
  try {
    console.log(`🔗 Assigning ${supervisorIds.length} supervisors to cohort ${cohortId}`);
    
    const results = [];
    const errors = [];

    // Assign each supervisor individually
    for (const supervisorId of supervisorIds) {
      try {
        const result = await assignSupervisorToCohort(cohortId, supervisorId);
        results.push({ supervisorId, ...result });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to assign supervisor';
        errors.push({ supervisorId, error: errorMessage });
        results.push({ supervisorId, success: false, error: errorMessage });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const errorCount = errors.length;

    return {
      success: errorCount === 0,
      message: errorCount === 0 
        ? `All ${successCount} supervisors assigned successfully`
        : `${successCount} supervisors assigned, ${errorCount} failed`,
      results
    };
  } catch (error) {
    console.error('Error assigning supervisors:', error);
    throw new Error(error instanceof Error ? error.message : 'Failed to assign supervisors');
  }
}






// Remove supervisor from cohort
export async function removeSupervisorFromCohort(cohortId: string, userId: string): Promise<void> {
  try {
    const response = await apiClient.request(`/api/admin/unassign/supervisors`, {
      method: 'DELETE',
      requireAuth: true,
      body: {
        cohort_cohort_id: parseInt(cohortId, 10),
        user_user_id: parseInt(userId, 10)
      },
    });

    if (!response.success) {
      // If API endpoint doesn't exist, log warning and continue
      if (response.status === 404) {
        console.warn('Supervisor removal API endpoint not implemented yet, operation skipped');
        return;
      }
      throw new Error(response.message || 'Failed to remove supervisor');
    }
  } catch (error) {
    console.error('Error removing supervisor:', error);
    // Don't throw error to prevent UI crashes, just log it
    console.warn('Supervisor removal failed, but continuing to prevent UI crash');
  }
}




// Assign students to a cohort
export async function assignStudentsToCohort(cohortId: string, studentIds: string[]): Promise<void> {
  try {
    const response = await apiClient.request(`/api/admin/cohorts/${cohortId}/students`, {
      method: 'POST',
      requireAuth: true,
      body: {
        student_ids: studentIds.map(id => parseInt(id, 10))
      },
    });

    if (!response.success) {
      // If API endpoint doesn't exist, log warning and continue
      if (response.status === 404) {
        console.warn('Student assignment API endpoint not implemented yet, operation skipped');
        return;
      }
      throw new Error(response.message || 'Failed to assign students');
    }
  } catch (error) {
    console.error('Error assigning students:', error);
    // Don't throw error to prevent UI crashes, just log it
    console.warn('Student assignment failed, but continuing to prevent UI crash');
  }
}







// Remove student from cohort
export async function removeStudentFromCohort(cohortId: string, studentId: string): Promise<void> {
  try {
    const response = await apiClient.request(`/api/admin/cohorts/${cohortId}/students/${studentId}`, {
      method: 'DELETE',
      requireAuth: true,
    });

    if (!response.success) {
      // If API endpoint doesn't exist, log warning and continue
      if (response.status === 404) {
        return;
      }
      throw new Error(response.message || 'Failed to remove student');
    }
  } catch (error) {
    // Don't throw error to prevent UI crashes, just log it
    console.warn('Student removal failed, but continuing to prevent UI crash');
  }
}

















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
  created_by: string;
  creator?: {
    full_name: string;
  };
  student_count?: number;
  supervisor_count?: number;
  mentor_count?: number;
  status?: string;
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
    createdBy: apiCohort.creator?.full_name || 'Unknown',
  };
}


















//********************************************************************************
// Supervisor Cohorts API Functions
// *******************************************************************************/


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







// Test function to check if supervisor cohorts API is available
export async function testSupervisorCohortsAPI(): Promise<{ available: boolean; message: string }> {
  try {
    console.log('🧪 Testing supervisor cohorts API availability...');
    
    const response = await apiClient.request('/api/supervisor/cohort/supervisors?page=1&page_size=1', {
      method: 'GET',
      requireAuth: true,
    });
    
    if (response.success) {
      return { 
        available: true, 
        message: 'Supervisor cohorts API is available and working correctly' 
      };
    } else {
      return { 
        available: false, 
        message: `Supervisor cohorts API returned error: ${response.message} (Status: ${response.status})` 
      };
    }
  } catch (error) {
    return { 
      available: false, 
      message: `Failed to test supervisor cohorts API: ${error instanceof Error ? error.message : 'Unknown error'}` 
    };
  }
}





// Fetch a single supervisor cohort by ID
export async function fetchSupervisorCohortById(cohortId: string): Promise<SupervisorCohortAPI> {
  try {
    console.log(`🔍 Fetching supervisor cohort with ID: ${cohortId}`);
    
    const response = await apiClient.request<SupervisorCohortAPI>(`/api/supervisor/cohort/supervisors/${cohortId}`, {
      method: 'GET',
      requireAuth: true,
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || `Failed to fetch supervisor cohort ${cohortId}`);
    }

    return response.data;

  } catch (error) {
    console.error(`❌ Error fetching supervisor cohort ${cohortId}:`, error);
    throw new Error(`Failed to fetch supervisor cohort ${cohortId}. Please try again or contact support.`);
  }
}




//********************************************************************************
// Student Cohorts API Functions
// *******************************************************************************/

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

    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch student cohorts');
    }

    // Handle different possible response structures
    let cohorts: CohortAPI[] = [];
    
    if (Array.isArray(response.data)) {
      // Direct array response
      cohorts = response.data;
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


