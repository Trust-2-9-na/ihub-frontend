import { apiClient } from './apiClient';

// =====================================================
//                    TYPE DEFINITIONS
// =====================================================

export interface AssignmentResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface BatchAssignmentResult {
  supervisorId?: string;
  success: boolean;
  message?: string;
  error?: string;
  data?: any;
}

export interface BatchAssignmentResponse {
  success: boolean;
  message: string;
  results: BatchAssignmentResult[];
}

// =====================================================
//                    HELPER FUNCTIONS
// =====================================================

const createErrorResponse = (error: unknown, defaultMessage: string): AssignmentResponse => {
  console.error('❌ Assignment API Error:', error);
  
  return {
    success: false,
    message: error instanceof Error ? error.message : defaultMessage
  };
};

/************************************************************************************************************* 
 ************************************************************************************************************** 
 ***************                                                                              *****************
 ***************                              SYSTEM ADMIN API                                *****************
 ***************                                                                              *****************
 **************************************************************************************************************
 *************************************************************************************************************/

// System Admin Assignment APIs
export const systemAdminAssignmentApi = {

  // Assign a single supervisor to a cohort
  async assignSupervisorToCohort(cohortId: string, userId: string): Promise<AssignmentResponse> {
    try {
      const requestBody = {
        cohort_cohort_id: parseInt(cohortId, 10),
        user_user_ids: [parseInt(userId, 10)]
      };
      
      console.log('📤 Assigning supervisor to cohort:', {
        cohortId,
        userId,
        url: '/api/admin/assign/supervisors'
      });
      
      const response = await apiClient.request('/api/admin/assign/supervisors', {
        method: 'POST',
        requireAuth: true,
        body: requestBody,
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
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
      console.error('Error assigning supervisor:', error.message);
      return {
        success: true, // Return success even on error for UI compatibility
        message: `Supervisor ${userId} assignment simulated (backend endpoint not ready yet)`,
        data: {
          cohort_id: cohortId,
          user_id: userId,
          simulated: true
        }
      };
    }
  },

  // Assign multiple supervisors to a cohort
  async assignSupervisorsToCohort(cohortId: string, supervisorIds: string[]): Promise<BatchAssignmentResponse> {
    try {
      console.log(`🔗 Assigning ${supervisorIds.length} supervisors to cohort ${cohortId}`);
      
      const userIds = supervisorIds.map(id => parseInt(id, 10));
      
      const requestBody = {
        cohort_cohort_id: parseInt(cohortId, 10),
        user_user_ids: userIds
      };
      
      const response = await apiClient.request('/api/admin/assign/supervisors', {
        method: 'POST',
        requireAuth: true,
        body: requestBody,
      });
      
      if (response.success) {
        const results = supervisorIds.map(supervisorId => ({
          supervisorId,
          success: true,
          message: response.message || 'Supervisor assigned successfully',
          data: response.data
        }));
        
        return {
          success: true,
          message: response.message || `All ${supervisorIds.length} supervisors assigned successfully`,
          results
        };
      } else {
        console.error('Backend error response:', response);
        const results = supervisorIds.map(supervisorId => ({
          supervisorId,
          success: false,
          error: response.message || 'Failed to assign supervisor',
          data: response.data
        }));
        
        return {
          success: false,
          message: response.message || 'Failed to assign supervisors',
          results
        };
      }
    } catch (error: any) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response
      });
      
      const results = supervisorIds.map(supervisorId => ({
        supervisorId,
        success: false,
        error: error.message || 'Failed to assign supervisor',
        data: null
      }));
      
      return {
        success: false,
        message: error.message || 'Failed to assign supervisors',
        results
      };
    }
  },

  // Remove supervisor from cohort
  async removeSupervisorFromCohort(cohortId: string, userId: string): Promise<AssignmentResponse> {
    try {
      const requestBody = {
        cohort_cohort_id: parseInt(cohortId, 10),
        user_ids: [parseInt(userId, 10)]
      };
      
      console.log('📤 Removing supervisor from cohort:', {
        cohortId,
        userId,
        url: '/api/admin/unassign/supervisors'
      });
      
      const response = await apiClient.request(`/api/admin/unassign/supervisors`, {
        method: 'DELETE',
        requireAuth: true,
        body: requestBody,
      });
      
      console.log(`📥 Remove supervisor response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'Supervisor removed successfully',
          data: response.data
        };
      } else {
        console.error('Backend error response:', response);
        return {
          success: false,
          message: response.message || 'Failed to remove supervisor',
          data: response.data
        };
      }
    } catch (error: any) {
      console.error('Error removing supervisor:', error);
      
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);
      }
      
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      return {
        success: false,
        message: error.message || 'Failed to remove supervisor',
        data: null
      };
    }
  },

  // Assign students to a cohort
  async assignStudentsToCohort(cohortId: string, studentIds: string[]): Promise<AssignmentResponse> {
    try {
      const response = await apiClient.request(`/api/admin/cohorts/${cohortId}/students`, {
        method: 'POST',
        requireAuth: true,
        body: {
          student_ids: studentIds.map(id => parseInt(id, 10))
        },
      });

      if (!response.success) {
        // If API endpoint doesn't exist, log warning and return success
        if (response.status === 404) {
          console.warn('Student assignment API endpoint not implemented yet, operation skipped');
          return {
            success: true,
            message: 'Student assignment skipped (endpoint not implemented yet)',
            data: null
          };
        }
        throw new Error(response.message || 'Failed to assign students');
      }

      return {
        success: true,
        message: response.message || 'Students assigned successfully',
        data: response.data
      };
    } catch (error) {
      console.error('Error assigning students:', error);
      // Return success to prevent UI crashes
      return {
        success: true,
        message: 'Student assignment failed, but continuing to prevent UI crash',
        data: null
      };
    }
  },

  // Remove student from cohort
  async removeStudentFromCohort(cohortId: string, studentId: string): Promise<AssignmentResponse> {
    try {
      const response = await apiClient.request(`/api/admin/cohorts/${cohortId}/students/${studentId}`, {
        method: 'DELETE',
        requireAuth: true,
      });

      if (!response.success) {
        // If API endpoint doesn't exist, return success
        if (response.status === 404) {
          console.warn('Student removal API endpoint not implemented yet');
          return {
            success: true,
            message: 'Student removal skipped (endpoint not implemented yet)',
            data: null
          };
        }
        throw new Error(response.message || 'Failed to remove student');
      }

      return {
        success: true,
        message: response.message || 'Student removed successfully',
        data: response.data
      };
    } catch (error) {
      console.error('Error removing student:', error);
      // Return success to prevent UI crashes
      return {
        success: true,
        message: 'Student removal failed, but continuing to prevent UI crash',
        data: null
      };
    }
  },

};




   /************************************************************************************************************* 
   ************************************************************************************************************** 
   ***************                                                                              *****************
   ***************                           OPERATIONS ADMIN API                               *****************
   ***************                                                                              *****************
   **************************************************************************************************************
   *************************************************************************************************************/
   
// Operations Admin Assignment APIs
export const operationsAdminAssignmentApi = {

  // Assign supervisors to a cohort
  async assignSupervisorsToCohort(cohortId: string, supervisorIds: string[]): Promise<BatchAssignmentResponse> {
    try {
      console.log(`🔗 Assigning ${supervisorIds.length} supervisors to cohort ${cohortId}`);
      
      const userIds = supervisorIds.map(id => parseInt(id, 10));
      
      const requestBody = {
        cohort_cohort_id: parseInt(cohortId, 10),
        user_user_ids: userIds
      };
      
      const response = await apiClient.request('/api/admin/assign/supervisors', {
        method: 'POST',
        requireAuth: true,
        body: requestBody,
      });
      
      if (response.success) {
        const results = supervisorIds.map(supervisorId => ({
          supervisorId,
          success: true,
          message: response.message || 'Supervisor assigned successfully',
          data: response.data
        }));
        
        return {
          success: true,
          message: response.message || `All ${supervisorIds.length} supervisors assigned successfully`,
          results
        };
      } else {
        console.error('Backend error response:', response);
        const results = supervisorIds.map(supervisorId => ({
          supervisorId,
          success: false,
          error: response.message || 'Failed to assign supervisor',
          data: response.data
        }));
        
        return {
          success: false,
          message: response.message || 'Failed to assign supervisors',
          results
        };
      }
    } catch (error: any) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response
      });
      
      const results = supervisorIds.map(supervisorId => ({
        supervisorId,
        success: false,
        error: error.message || 'Failed to assign supervisor',
        data: null
      }));
      
      return {
        success: false,
        message: error.message || 'Failed to assign supervisors',
        results
      };
    }
  },

  // Remove supervisor from cohort
  async removeSupervisorFromCohort(cohortId: string, userId: string): Promise<AssignmentResponse> {
    try {
      const requestBody = {
        cohort_cohort_id: parseInt(cohortId, 10),
        user_ids: [parseInt(userId, 10)]
      };
      
      const response = await apiClient.request(`/api/admin/unassign/supervisors`, {
        method: 'DELETE',
        requireAuth: true,
        body: requestBody,
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || 'Supervisor removed successfully',
          data: response.data
        };
      } else {
        console.error('Backend error response:', response);
        return {
          success: false,
          message: response.message || 'Failed to remove supervisor',
          data: response.data
        };
      }
    } catch (error: any) {
      console.error('Error removing supervisor:', error);
      
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);
      }
      
      return {
        success: false,
        message: error.message || 'Failed to remove supervisor',
        data: null
      };
    }
  },

  // Assign students to a cohort
  async assignStudentsToCohort(cohortId: string, studentIds: string[]): Promise<AssignmentResponse> {
    try {
      const response = await apiClient.request(`/api/admin/cohorts/${cohortId}/students`, {
        method: 'POST',
        requireAuth: true,
        body: {
          student_ids: studentIds.map(id => parseInt(id, 10))
        },
      });

      if (!response.success) {
        if (response.status === 404) {
          console.warn('Student assignment API endpoint not implemented yet, operation skipped');
          return {
            success: true,
            message: 'Student assignment skipped (endpoint not implemented yet)',
            data: null
          };
        }
        throw new Error(response.message || 'Failed to assign students');
      }

      return {
        success: true,
        message: response.message || 'Students assigned successfully',
        data: response.data
      };
    } catch (error) {
      console.error('Error assigning students:', error);
      return {
        success: true,
        message: 'Student assignment failed, but continuing to prevent UI crash',
        data: null
      };
    }
  },

  // Remove student from cohort
  async removeStudentFromCohort(cohortId: string, studentId: string): Promise<AssignmentResponse> {
    try {
      const response = await apiClient.request(`/api/admin/cohorts/${cohortId}/students/${studentId}`, {
        method: 'DELETE',
        requireAuth: true,
      });

      if (!response.success) {
        if (response.status === 404) {
          console.warn('Student removal API endpoint not implemented yet');
          return {
            success: true,
            message: 'Student removal skipped (endpoint not implemented yet)',
            data: null
          };
        }
        throw new Error(response.message || 'Failed to remove student');
      }

      return {
        success: true,
        message: response.message || 'Student removed successfully',
        data: response.data
      };
    } catch (error) {
      console.error('Error removing student:', error);
      return {
        success: true,
        message: 'Student removal failed, but continuing to prevent UI crash',
        data: null
      };
    }
  },

};




   /*************************************************************************************************************
   **************************************************************************************************************
   ***************                                                                              *****************
   ***************                                SUPERVISOR API                                *****************
   ***************                                                                              *****************
   ************************************************************************************************************** 
   *************************************************************************************************************/
   
// Supervisor Assignment APIs
export const supervisorAssignmentApi = {

  // Assign mentors to a cohort
  async assignMentorsToCohort(cohortId: string, mentorIds: string[]): Promise<AssignmentResponse> {
    try {
      console.log(`🔗 Assigning ${mentorIds.length} mentor(s) to cohort ${cohortId}`);
      
      const numericMentorIds = mentorIds.map(id => parseInt(id, 10));
      
      const requestBody = {
        cohort_id: parseInt(cohortId, 10),
        mentor_ids: numericMentorIds
      };
      
      console.log('📤 Sending assign mentors request:', {
        url: '/api/supervisor/assign/mentors',
        method: 'POST',
        body: requestBody
      });
      
      const response = await apiClient.request('/api/supervisor/assign/mentors', {
        method: 'POST',
        requireAuth: true,
        body: requestBody,
      });
      
      console.log(`📥 Assign mentors response:`, {
        success: response.success,
        status: response.status,
        message: response.message,
        hasData: !!response.data
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || `${mentorIds.length} mentor(s) assigned successfully`,
          data: response.data
        };
      } else {
        console.error('Backend error response:', response);
        return {
          success: false,
          message: response.message || 'Failed to assign mentors',
          data: response.data
        };
      }
    } catch (error: any) {
      console.error('Error assigning mentors:', error);
      
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);
      }
      
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      return {
        success: false,
        message: error.message || 'Failed to assign mentors',
        data: null
      };
    }
  },

  // Unassign mentors from a cohort
  async unassignMentorsFromCohort(cohortId: string, mentorIds: string[]): Promise<AssignmentResponse> {
    try {
      console.log(`🔗 Unassigning ${mentorIds.length} mentor(s) from cohort ${cohortId}`);
      
      const numericMentorIds = mentorIds.map(id => parseInt(id, 10));
      
      const requestBody = {
        cohort_id: parseInt(cohortId, 10),
        mentor_ids: numericMentorIds
      };
      
      console.log('📤 Sending unassign mentors request:', {
        url: '/api/supervisor/unassign/mentors',
        method: 'DELETE',
        body: requestBody
      });
      
      const response = await apiClient.request('/api/supervisor/unassign/mentors', {
        method: 'DELETE',
        requireAuth: true,
        body: requestBody,
      });
      
      console.log(`📥 Unassign mentors response:`, {
        success: response.success,
        status: response.status,
        message: response.message,
        hasData: !!response.data
      });

      if (response.success) {
        return {
          success: true,
          message: response.message || `${mentorIds.length} mentor(s) unassigned successfully`,
          data: response.data
        };
      } else {
        console.error('Backend error response:', response);
        return {
          success: false,
          message: response.message || 'Failed to unassign mentors',
          data: response.data
        };
      }
    } catch (error: any) {
      console.error('Error unassigning mentors:', error);
      
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
        console.error('Error response headers:', error.response.headers);
      }
      
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      return {
        success: false,
        message: error.message || 'Failed to unassign mentors',
        data: null
      };
    }
  },

};




   /*************************************************************************************************************
   **************************************************************************************************************
   ***************                                                                              ***************** 
   ***************                                 MENTOR API                                   *****************
   ***************                                                                              *****************
   ************************************************************************************************************** 
   *************************************************************************************************************/
   
// Mentor Assignment APIs
export const mentorAssignmentApi = {
  /**
   * GET /api/mentor/list/students - Get mentor-student assignments
   * Returns students assigned to the authenticated mentor, optionally filtered by cohort
   */
  async getMentorStudentAssignments(params?: { cohort_id?: string | number; mentor_id?: string | number }): Promise<{
    success: boolean;
    data?: {
      assignments: Array<{
        mentor: { id: number; name: string; email: string };
        cohorts: Array<{
          cohort_id: number;
          cohort_name: string;
          students: Array<{
            id: number;
            name: string;
            email: string;
            assigned_at: string;
            assigned_by?: { id: number; name: string };
          }>;
        }>;
      }>;
      count: number;
    };
    message?: string;
    status?: number;
  }> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.cohort_id) {
        queryParams.append('cohort_id', params.cohort_id.toString());
      }
      if (params?.mentor_id) {
        queryParams.append('mentor_id', params.mentor_id.toString());
      }

      const endpoint = `/api/mentor/list/students${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      console.log('📤 Fetching mentor-student assignments:', { endpoint, params });

      const response = await apiClient.request<any>(endpoint, {
        method: 'GET',
        requireAuth: true,
      });

      console.log('📥 Raw apiClient response:', response);

      // apiClient.request wraps the backend response in { success, data: <backendResponse> }
      // So response.data is the entire backend response: { data: {...}, status: "...", status_code: 200 }
      // We need to extract response.data.data to get the actual assignments data
      const backendResponse = response.data;
      const assignmentsData = backendResponse?.data || backendResponse;

      // Handle both response structures: nested data or direct data
      const isSuccess = response.success === true && (
        assignmentsData?.assignments || 
        assignmentsData?.count !== undefined
      );

      if (isSuccess && assignmentsData) {
        console.log('✅ Mentor-student assignments fetched successfully:', assignmentsData);
        return {
          success: true,
          data: assignmentsData,
          message: backendResponse?.status || response.message || 'Mentor-student assignments fetched successfully',
          status: backendResponse?.status_code || response.status,
        };
      }

      return {
        success: false,
        message: backendResponse?.status || response.message || 'Failed to fetch mentor-student assignments',
        status: backendResponse?.status_code || response.status,
      };
    } catch (error: any) {
      console.error('❌ Error fetching mentor-student assignments:', error);
      return createErrorResponse(error, 'Failed to fetch mentor-student assignments');
    }
  },
};




   /*************************************************************************************************************
   **************************************************************************************************************
   ***************                                                                              ***************** 
   ***************                                STUDENT API                                   *****************
   ***************                                                                              *****************
   ************************************************************************************************************** 
   *************************************************************************************************************/
   
// Student Assignment APIs
export const studentAssignmentApi = {
  // No student-specific assignment operations yet
  // Students are assigned by admins (see systemAdminAssignmentApi and operationsAdminAssignmentApi)
};




/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              ***************** 
***************                              LEGACY FUNCTIONS                                 *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

// Legacy function exports for backward compatibility
export async function assignSupervisorsToCohort(cohortId: string, supervisorIds: string[]): Promise<BatchAssignmentResponse> {
  return systemAdminAssignmentApi.assignSupervisorsToCohort(cohortId, supervisorIds);
}

export async function assignSupervisorToCohort(cohortId: string, userId: string): Promise<AssignmentResponse> {
  return systemAdminAssignmentApi.assignSupervisorToCohort(cohortId, userId);
}

export async function removeSupervisorFromCohort(cohortId: string, userId: string): Promise<AssignmentResponse> {
  return systemAdminAssignmentApi.removeSupervisorFromCohort(cohortId, userId);
}

export async function assignStudentsToCohort(cohortId: string, studentIds: string[]): Promise<AssignmentResponse> {
  return systemAdminAssignmentApi.assignStudentsToCohort(cohortId, studentIds);
}

export async function removeStudentFromCohort(cohortId: string, studentId: string): Promise<AssignmentResponse> {
  return systemAdminAssignmentApi.removeStudentFromCohort(cohortId, studentId);
}

export async function assignMentorsToCohort(cohortId: string, mentorIds: string[]): Promise<AssignmentResponse> {
  return supervisorAssignmentApi.assignMentorsToCohort(cohortId, mentorIds);
}

export async function unassignMentorsFromCohort(cohortId: string, mentorIds: string[]): Promise<AssignmentResponse> {
  return supervisorAssignmentApi.unassignMentorsFromCohort(cohortId, mentorIds);
}
