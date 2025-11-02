import { apiClient, ApiResponse } from './apiClient';

/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                         MENTOR FEEDBACK API                                  *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Mentor Feedback Types
export interface MentorFeedbackRequest {
  mentor_report_id?: number;
  item_id?: number;
  student_id: number;
  mentor_cohort_id: number;
  comment: string;
  rating?: number;
  recommendation: string;
  is_public: boolean;
}

export interface MentorFeedbackResponse {
  id: number;
  mentor_id: number;
  mentor_name: string;
  item_id?: number;
  item_name?: string;
  comment: string;
  rating?: number;
  recommendation: string;
  is_public: boolean;
  student_id: number;
  student_name: string;
  mentor_cohort_id: number;
  mentor_cohort_name?: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface MentorFeedbackApiResponse<T> extends ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
}

// Mentor Feedback API
export const mentorFeedbackApi = {
  /**
   * POST /api/mentor/mentor/feedback - Create mentor feedback
   * @param feedbackData - The feedback data to create
   * @returns Promise with the created feedback
   */
  async createFeedback(feedbackData: MentorFeedbackRequest): Promise<MentorFeedbackApiResponse<MentorFeedbackResponse>> {
    try {
      console.log('🔍 Creating mentor feedback:', feedbackData);
      
      const response = await apiClient.post<any>('/api/mentor/mentor/feedback', feedbackData);
      
      console.log('📥 Create feedback API response:', response);
      
      if (response.success && response.data) {
        let feedback: MentorFeedbackResponse | undefined;
        
        // Handle different possible response structures
        if (response.data.data) {
          feedback = response.data.data;
        } else if (response.data) {
          feedback = response.data;
        }
        
        if (feedback) {
          return {
            success: true,
            data: feedback,
            message: response.message || 'Feedback created successfully',
            status: response.status || 200
          };
        }
      }
      
      return {
        success: false,
        data: undefined,
        message: response.message || 'Failed to create feedback',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error creating mentor feedback:', error);
      
      return {
        success: false,
        data: undefined,
        message: error instanceof Error ? error.message : 'Failed to create feedback',
        status: 500
      };
    }
  },

  /**
   * GET /api/mentor/mentor/feedback - Get mentor feedbacks (for mentors)
   * GET /api/student/mentor/feedback - Get mentor feedbacks (for students)
   * GET /api/supervisor/mentor/feedback - Get mentor feedbacks (for supervisors)
   * @param studentId - Optional student ID to filter by
   * @param userRole - Optional user role to determine the correct endpoint
   * @returns Promise with the list of feedbacks
   */
  async getFeedbacks(studentId?: number, userRole?: string): Promise<MentorFeedbackApiResponse<MentorFeedbackResponse[]>> {
    try {
      console.log('🔍 Fetching mentor feedbacks', studentId ? `for student ${studentId}` : '', userRole ? `as ${userRole}` : '');
      
      // Determine the correct endpoint based on user role
      let baseEndpoint = '/api/mentor/mentor/feedback'; // Default for mentors
      if (userRole) {
        const roleLower = userRole.toLowerCase();
        if (roleLower === 'student') {
          baseEndpoint = '/api/student/mentor/feedback';
        } else if (roleLower === 'supervisor') {
          baseEndpoint = '/api/supervisor/mentor/feedback';
        } else if (roleLower === 'mentor') {
          baseEndpoint = '/api/mentor/mentor/feedback';
        }
      }
      
      const endpoint = studentId 
        ? `${baseEndpoint}?student_id=${studentId}`
        : baseEndpoint;
      
      console.log('📡 Using endpoint:', endpoint);
      
      const response = await apiClient.get<any>(endpoint);
      
      console.log('📥 Get feedbacks API response:', response);
      console.log('📊 Response structure:', {
        success: response.success,
        hasData: !!response.data,
        dataType: typeof response.data,
        isArray: Array.isArray(response.data),
        dataKeys: response.data && typeof response.data === 'object' ? Object.keys(response.data) : null
      });
      
      if (response.success && response.data) {
        let feedbacks: MentorFeedbackResponse[] = [];
        
        // Backend Json method returns: { status_code, status, data: {...} }
        // So response.data = { status_code, status, data: [...] }
        // Need to check response.data.data for the actual array
        let rawData = response.data;
        
        // Check if it's the backend wrapped structure
        if (rawData && typeof rawData === 'object' && 'data' in rawData) {
          // Backend structure: { status_code, status, data: [...] }
          if (Array.isArray(rawData.data)) {
            feedbacks = rawData.data;
            console.log('✅ Found array in response.data.data (backend wrapped)');
          } else if (rawData.data && typeof rawData.data === 'object' && 'data' in rawData.data) {
            // Double nested: { status_code, status, data: { data: [...] } }
            if (Array.isArray(rawData.data.data)) {
              feedbacks = rawData.data.data;
              console.log('✅ Found array in response.data.data.data (double nested)');
            }
          }
        } else if (Array.isArray(rawData)) {
          // Direct array (shouldn't happen but handle it)
          feedbacks = rawData;
          console.log('✅ Found direct array in response.data');
        }
        
        // Fallback: try common patterns
        if (feedbacks.length === 0) {
          if (rawData?.feedbacks && Array.isArray(rawData.feedbacks)) {
            feedbacks = rawData.feedbacks;
            console.log('✅ Found array in response.data.feedbacks');
          } else {
            console.warn('⚠️ Could not find array in response structure:', {
              rawData,
              keys: rawData && typeof rawData === 'object' ? Object.keys(rawData) : null,
              isArray: Array.isArray(rawData),
              hasData: rawData?.data !== undefined,
              dataIsArray: Array.isArray(rawData?.data)
            });
          }
        }
        
        console.log('📋 Extracted feedbacks:', feedbacks.length);
        
        return {
          success: true,
          data: feedbacks,
          message: response.message || 'Feedbacks retrieved successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        data: [],
        message: response.message || 'Failed to retrieve feedbacks',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error fetching mentor feedbacks:', error);
      
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to retrieve feedbacks',
        status: 500
      };
    }
  },

  /**
   * PUT /api/mentor/mentor/feedback/{id} - Update mentor feedback
   * Note: Backend expects ID in URL path
   * @param feedbackId - The feedback ID to update
   * @param updateData - The data to update
   * @returns Promise with the updated feedback
   */
  async updateFeedback(
    feedbackId: number,
    updateData: Partial<Pick<MentorFeedbackRequest, 'comment' | 'rating' | 'recommendation' | 'is_public'>>
  ): Promise<MentorFeedbackApiResponse<MentorFeedbackResponse>> {
    try {
      console.log('🔍 Updating mentor feedback:', feedbackId, updateData);
      
      // Backend expects ID in URL path
      const response = await apiClient.put<any>(`/api/mentor/mentor/feedback/${feedbackId}`, updateData);
      
      console.log('📥 Update feedback API response:', response);
      
      if (response.success && response.data) {
        let feedback: MentorFeedbackResponse | undefined;
        
        // Handle different possible response structures
        if (response.data.data) {
          feedback = response.data.data;
        } else if (response.data) {
          feedback = response.data;
        }
        
        if (feedback) {
          return {
            success: true,
            data: feedback,
            message: response.message || 'Feedback updated successfully',
            status: response.status || 200
          };
        }
      }
      
      return {
        success: false,
        data: undefined,
        message: response.message || 'Failed to update feedback',
        status: response.status || 500
      };
      
    } catch (error) {
      console.error('❌ Error updating mentor feedback:', error);
      
      return {
        success: false,
        data: undefined,
        message: error instanceof Error ? error.message : 'Failed to update feedback',
        status: 500
      };
    }
  },

  /**
   * DELETE /api/mentor/mentor/feedback - Delete/Manage mentor feedbacks
   * @param feedbackIds - Array of feedback IDs to manage
   * @param action - Action to perform: 'archive', 'unarchive', or 'delete'
   * @returns Promise with the result
   */
  async manageFeedbacks(
    feedbackIds: number[],
    action: 'archive' | 'unarchive' | 'delete',
    userRole?: string
  ): Promise<MentorFeedbackApiResponse<any>> {
    try {
      console.log('🔍 Managing mentor feedbacks:', feedbackIds, action, userRole);
      
      // Determine the correct endpoint based on user role
      // For mentors, use mentor endpoint; for supervisors, use supervisor endpoint
      // The backend will determine permissions based on authenticated user
      let endpoint = '/api/mentor/mentor/feedback';
      if (userRole) {
        const roleLower = userRole.toLowerCase();
        if (roleLower === 'supervisor') {
          endpoint = '/api/supervisor/mentor/feedback';
        } else if (roleLower === 'mentor') {
          endpoint = '/api/mentor/mentor/feedback';
        }
      }
      
      console.log('📡 Using endpoint:', endpoint);
      
      const response = await apiClient.request<any>(endpoint, {
        method: 'DELETE',
        body: {
          feedback_ids: feedbackIds,
          action: action
        },
        requireAuth: true
      });
      
      console.log('📥 Manage feedbacks API response:', response);
      
      return {
        success: response.success,
        data: response.data,
        message: response.message || `Feedback ${action} successful`,
        status: response.status || 200
      };
      
    } catch (error) {
      console.error('❌ Error managing mentor feedbacks:', error);
      
      return {
        success: false,
        data: undefined,
        message: error instanceof Error ? error.message : `Failed to ${action} feedback`,
        status: 500
      };
    }
  },
};

