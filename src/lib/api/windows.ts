import { apiClient, ApiResponse } from './apiClient';
import { 
  ProposalWindow, 
  CreateProposalWindowRequest, 
  UpdateProposalWindowRequest, 
  WindowFilters, 
  WindowApiResponse 
} from '../../types/window';






// =====================================================
//                    HELPER FUNCTIONS
// =====================================================

// Helper function to transform backend window data to frontend format
const transformWindowData = (backendWindow: any): ProposalWindow => {
  console.log('🔄 Transforming individual window:', backendWindow);

  

  // Determine status based on dates
  const now = new Date();
  const startDate = new Date(backendWindow.start_date);
  const deadline = new Date(backendWindow.deadline);
  


  let status = 'upcoming';
  if (now >= startDate && now <= deadline) {
    status = 'active';
  } else if (now > deadline) {
    status = 'expired';
  }
  


  const transformed = {
    id: backendWindow.window_id?.toString() || backendWindow.id?.toString() || '',
    title: backendWindow.title || '',
    startDate: backendWindow.start_date || backendWindow.startDate || '',
    deadline: backendWindow.deadline || backendWindow.end_date || '',
    cohortId: backendWindow.cohort_id?.toString() || backendWindow.cohortId?.toString() || '',
    status: status as 'active' | 'inactive' | 'upcoming' | 'expired',
    createdBy: backendWindow.created_by || backendWindow.createdBy || '',
    createdAt: backendWindow.created_at || backendWindow.createdAt || '',
    updatedAt: backendWindow.updated_at || backendWindow.updatedAt || backendWindow.created_at || backendWindow.createdAt || '',
    description: backendWindow.description,
    maxSubmissions: backendWindow.max_submissions || backendWindow.maxSubmissions,
    currentSubmissions: backendWindow.sent_to || backendWindow.current_submissions || backendWindow.currentSubmissions || 0,
    school: backendWindow.school || '',
    program: backendWindow.program || '',
    yearOfStudy: backendWindow.year || '',
  };
  


  console.log('✨ Transformed window:', transformed);
  return transformed;
};






// Helper function to transform backend response
const transformWindowResponse = (response: any): WindowApiResponse<ProposalWindow[]> => {
  
  // Check if response.data has windows (raw backend format)
  if (response.data && response.data.windows) {
    // Backend returns { data: { windows: [...] } } 
    const transformedWindows = response.data.windows.map((window: any, index: number) => {
      return transformWindowData(window);
    });
  
    

    const result = {
      success: true,
      data: transformedWindows,
      message: response.data.status || 'Windows retrieved successfully',
      status: response.data.status_code || 200
    };

    return result;


  } else if (response.data && response.data.data && response.data.data.windows) {


    // API client wrapped the response, so backend data is nested
    const transformedWindows = response.data.data.windows.map((window: any, index: number) => {
      return transformWindowData(window);
    });
    



    const result = {
      success: true,
      data: transformedWindows,
      message: response.data.data.status || 'Windows retrieved successfully',
      status: response.data.data.status_code || 200
    };
    

    return result;


  } else if (Array.isArray(response.data)) {

    // Backend returns { data: [...] }
    const transformedWindows = response.data.map(transformWindowData);
    return {
      success: true,
      data: transformedWindows,
      message: response.status || 'Windows retrieved successfully',
      status: response.status_code || 200
    };

  } else {

    // Fallback for other formats
    return {
      success: response.success || false,
      data: response.data ? [transformWindowData(response.data)] : [],
      message: response.message || response.status || 'Unknown response format',
      status: response.status || response.status_code || 500
    };

  }
};






// Helper function to determine window status based on dates
export function getWindowStatus(startDate: string, deadline: string): 'upcoming' | 'active' | 'closed' {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(deadline);

  if (now < start) {
    return 'upcoming';
  } else if (now >= start && now <= end) {
    return 'active';
  } else {
    return 'closed';
  }

}






// Helper function to check if a window is currently accepting submissions
export function isWindowAcceptingSubmissions(window: ProposalWindow): boolean {
  return getWindowStatus(window.startDate, window.deadline) === 'active';
}






// Helper function to get time remaining until window closes
export function getTimeRemaining(deadline: string): {
  days: number;
  hours: number;
  minutes: number;
  isExpired: boolean;
} {
  const now = new Date();
  const end = new Date(deadline);
  const diff = end.getTime() - now.getTime();

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, isExpired: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return { days, hours, minutes, isExpired: false };

}
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              ***************** 
***************                           SYSTEM ADMIN WINDOW API                            *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

// System Admin Window Management APIs
export const systemAdminWindowApi = {


  // GET /api/admin/submission-windows - Get all proposal windows (system admin)
  async getWindows(filters?: WindowFilters): Promise<WindowApiResponse<ProposalWindow[]>> {

    try {

      const params = new URLSearchParams();
      if (filters) {

        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            params.append(key, value.toString());
          }
        });

      }
      

      const response = await apiClient.get<any>(`/api/admin/submission-windows?${params.toString()}`);
      console.log('🔄 API response:', response);
      

      // The API client wraps the response, so we need to access the nested data
      const backendResponse = response.data;
      console.log('🔄 Backend response data:', backendResponse);
      

      // Handle the actual backend response format: { data: { windows: [...] }, status: "...", status_code: 200 }
      if (backendResponse && backendResponse.data && backendResponse.data.windows && Array.isArray(backendResponse.data.windows)) {
        console.log('📊 Found windows:', backendResponse.data.windows.length);
        

        const transformedWindows = backendResponse.data.windows.map((window: any) => {
          return transformWindowData(window);
        });
        

        return {
          success: true,
          data: transformedWindows,
          message: backendResponse.status || 'Windows fetched successfully',
          status: backendResponse.status_code || 200
        };

      }


      // Fallback for other formats
      return {
        success: false,
        data: [],
        message: response.message || 'Failed to fetch windows',
        status: response.status || 500
      };

    } catch (error) {

      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to fetch windows',
        status: 500
      };

    }

  },






  // POST /api/admin/submission-windows - Create new proposal window (system admin)
  async createWindow(data: CreateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('🚀 Creating system admin proposal window with data:', data);
    
    try {
      // Transform frontend data to backend format
      const backendData = {
        title: data.title,
        start_date: data.startDate,
        deadline: data.deadline,
        school: data.school || null,
        program: data.program || null,
        year: data.yearOfStudy || null
      };



      console.log('📤 Sending data to backend:', backendData);      
      const response = await apiClient.post<any>('/api/admin/submission-windows', backendData);
      
      if (response.success && response.data) {
        const transformedWindow = transformWindowData(response.data);
        return {
          success: true,
          data: transformedWindow,
          message: response.message || 'Proposal window created successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        data: undefined,
        message: response.message || 'Failed to create proposal window',
        status: response.status || 500
      };

    } catch (error) {
      return {
        success: false,
        data: undefined,
        message: error instanceof Error ? error.message : 'Failed to create proposal window',
        status: 500
      };
    }
  },






  // PUT /api/admin/submission-windows/{id} - Update proposal window (system admin)
  async updateWindow(windowId: string, data: UpdateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('🔄 Updating window:', { windowId, data });
    
    try {
      // Transform frontend data to backend format
      const backendData: any = {
        id: parseInt(windowId)
      };
      
      if (data.title !== undefined) backendData.title = data.title;
      if (data.startDate !== undefined) backendData.start_date = data.startDate;
      if (data.deadline !== undefined) backendData.deadline = data.deadline;
      if (data.school !== undefined) backendData.school = data.school;
      if (data.program !== undefined) backendData.program = data.program;
      if (data.yearOfStudy !== undefined) backendData.year = data.yearOfStudy;
      
      const response = await apiClient.put<any>(`/api/admin/submission-windows/${windowId}?window_id=${parseInt(windowId)}`, backendData);

      if (response.success && response.data) {
        const transformedWindow = transformWindowData(response.data);
        return {
          success: true,
          data: transformedWindow,
          message: response.message || 'Proposal window updated successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        data: undefined,
        message: response.message || 'Failed to update proposal window',
        status: response.status || 500
      };

    } catch (error) {
      return {
        success: false,
        data: undefined,
        message: error instanceof Error ? error.message : 'Failed to update proposal window',
        status: 500
      };
    }
  },





  // DELETE /api/admin/submission-windows - Soft delete proposal window (system admin) - SEND TO TRASH
  async deleteWindow(windowId: string): Promise<WindowApiResponse<void>> {
    try {
      const response = await apiClient.delete<any>('/api/admin/submission-windows', {
        body: {
          window_ids: [parseInt(windowId)],
          action: 'delete' 
        }
      });
      
      if (response.success) {
        return {
          success: true,
          message: 'Window moved to trash successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to move window to trash',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error soft deleting window:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to move window to trash',
        status: 500
      };
    }
  },




  // POST /api/admin/submission-windows - Archive proposal window (system admin) - SEND TO TRASH
  async archiveWindow(windowId: string): Promise<WindowApiResponse<void>> {
    try {
      const response = await apiClient.delete<any>('/api/admin/submission-windows', {
        body: {
          window_ids: [parseInt(windowId)],
          action: 'archive'
        }
      });
      
      if (response.success) {
        return {
          success: true,
          message: 'Window archived successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to archive window',
        status: response.status || 500
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to archive window',
        status: 500
      };
    }
  },






  // POST /api/admin/submission-windows - Bulk delete multiple windows (system admin) - PERMANENT DELETE
  async deleteWindows(windowIds: string[]): Promise<WindowApiResponse<any>> {
    console.log('🗑️ Permanently deleting windows:', windowIds);
    
    try {
      const response = await apiClient.post<any>('/api/admin/submission-windows', {
        window_ids: windowIds.map(id => parseInt(id)),
        action: 'delete'
      });
      
      console.log('📥 Bulk delete windows response:', response);
      
      if (response.success) {
        return {
          success: true,
          message: `${windowIds.length} windows permanently deleted successfully`,
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to delete windows',
        status: response.status || 500
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete windows',
        status: 500
      };
    }
  },





  // POST /api/admin/submission-windows - Bulk archive multiple windows (system admin) - SEND TO TRASH
  async archiveWindows(windowIds: string[]): Promise<WindowApiResponse<any>> {
    console.log('📦 Archiving windows:', windowIds);
    
    try {
      const response = await apiClient.post<any>('/api/admin/submission-windows', {
        window_ids: windowIds.map(id => parseInt(id)),
        action: 'archive'
      });
      
      if (response.success) {
        return {
          success: true,
          message: `${windowIds.length} windows archived successfully`,
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to archive windows',
        status: response.status || 500
      };

    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to archive windows',
        status: 500
      };
    }
  },

  // GET /api/admin/submission-windows/stats - Get window statistics (system admin) - NOT IMPLEMENTED IN BACKEND
  async getWindowStats(): Promise<WindowApiResponse<any>> {
    console.log('⚠️ Window stats not implemented in backend');
    
    return {
      success: false,
      message: 'Window stats not implemented in backend',
      status: 501
    };
  },
};












/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                         OPERATIONS ADMIN WINDOW API                          *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/


// Operations Admin Window Management APIs
export const operationsAdminWindowApi = {



  // GET /api/admin/submission-windows - Get all proposal windows (operations admin)
  async getWindows(filters?: WindowFilters): Promise<WindowApiResponse<ProposalWindow[]>> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            params.append(key, value.toString());
          }
        });
      }
      
      const response = await apiClient.get<any>(`/api/admin/submission-windows?${params.toString()}`);
      console.log('🔄 Operations Admin API response:', response);
      
      // The API client wraps the response, so we need to access the nested data
      const backendResponse = response.data;
      console.log('🔄 Backend response data:', backendResponse);
      
      // Handle the actual backend response format: { data: { windows: [...] }, status: "...", status_code: 200 }
      if (backendResponse && backendResponse.data && backendResponse.data.windows && Array.isArray(backendResponse.data.windows)) {
        console.log('📊 Found windows:', backendResponse.data.windows.length);
        
        const transformedWindows = backendResponse.data.windows.map((window: any) => {
          return transformWindowData(window);
        });
        
        return {
          success: true,
          data: transformedWindows,
          message: backendResponse.status || 'Windows fetched successfully',
          status: backendResponse.status_code || 200
        };
      }
      
      // Fallback for other formats
      return {
        success: false,
        data: [],
        message: response.message || 'Failed to fetch windows',
        status: response.status || 500
      };
    } catch (error) {
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to fetch windows',
        status: 500
      };
    }
  },




  // POST /api/admin/submission-windows - Create new proposal window (operations admin)
  async createWindow(data: CreateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('🚀 Creating operations admin proposal window with data:', data);
    
    try {
      // Transform frontend data to backend format
      const backendData = {
        title: data.title,
        start_date: data.startDate,
        deadline: data.deadline,
        school: data.school || null,
        program: data.program || null,
        year: data.yearOfStudy || null
      };
      
      console.log('📤 Sending data to backend:', backendData);
      
      const response = await apiClient.post<any>('/api/admin/submission-windows', backendData);
      
      if (response.success && response.data) {
        const transformedWindow = transformWindowData(response.data);
        return {
          success: true,
          data: transformedWindow,
          message: response.message || 'Proposal window created successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        data: undefined,
        message: response.message || 'Failed to create proposal window',
        status: response.status || 500
      };

    } catch (error) {
      return {
        success: false,
        data: undefined,
        message: error instanceof Error ? error.message : 'Failed to create proposal window',
        status: 500
      };
    }
  },





  // PUT /api/admin/submission-windows/{id} - Update proposal window (operations admin)
  async updateWindow(windowId: string, data: UpdateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('🔄 Updating operations admin window:', { windowId, data });
    
    try {
      // Transform frontend data to backend format
      const backendData: any = {
        id: parseInt(windowId)
      };
      
      if (data.title !== undefined) backendData.title = data.title;
      if (data.startDate !== undefined) backendData.start_date = data.startDate;
      if (data.deadline !== undefined) backendData.deadline = data.deadline;
      if (data.school !== undefined) backendData.school = data.school;
      if (data.program !== undefined) backendData.program = data.program;
      if (data.yearOfStudy !== undefined) backendData.year = data.yearOfStudy;
      
      const response = await apiClient.put<any>(`/api/admin/submission-windows/${windowId}?window_id=${parseInt(windowId)}`, backendData);

      if (response.success && response.data) {
        const transformedWindow = transformWindowData(response.data);
        return {
          success: true,
          data: transformedWindow,
          message: response.message || 'Proposal window updated successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        data: undefined,
        message: response.message || 'Failed to update proposal window',
        status: response.status || 500
      };

    } catch (error) {
      return {
        success: false,
        data: undefined,
        message: error instanceof Error ? error.message : 'Failed to update proposal window',
        status: 500
      };
    }
  },





  // DELETE /api/admin/submission-windows - Soft delete proposal window (operations admin) - SEND TO TRASH
  async deleteWindow(windowId: string): Promise<WindowApiResponse<void>> {
    try {
      const response = await apiClient.delete<any>('/api/admin/submission-windows', {
        body: {
          window_ids: [parseInt(windowId)],
          action: 'delete' 
        }
      });
      
      if (response.success) {
        return {
          success: true,
          message: 'Window moved to trash successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to move window to trash',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error soft deleting window:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to move window to trash',
        status: 500
      };
    }
  },



  // POST /api/admin/submission-windows - Archive proposal window (operations admin) - SEND TO TRASH
  async archiveWindow(windowId: string): Promise<WindowApiResponse<void>> {
    try {
      const response = await apiClient.delete<any>('/api/admin/submission-windows', {
        body: {
          window_ids: [parseInt(windowId)],
          action: 'archive'
        }
      });
      
      if (response.success) {
        return {
          success: true,
          message: 'Window archived successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to archive window',
        status: response.status || 500
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to archive window',
        status: 500
      };
    }
  },




  // POST /api/admin/submission-windows - Bulk delete multiple windows (operations admin) - PERMANENT DELETE
  async deleteWindows(windowIds: string[]): Promise<WindowApiResponse<any>> {
    console.log('🗑️ Permanently deleting windows:', windowIds);
    
    try {
      const response = await apiClient.post<any>('/api/admin/submission-windows', {
        window_ids: windowIds.map(id => parseInt(id)),
        action: 'delete'
      });
      
      console.log('📥 Bulk delete windows response:', response);
      
      if (response.success) {
        return {
          success: true,
          message: `${windowIds.length} windows permanently deleted successfully`,
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to delete windows',
        status: response.status || 500
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete windows',
        status: 500
      };
    }
  },





  // POST /api/admin/submission-windows - Bulk archive multiple windows (operations admin) - SEND TO TRASH
  async archiveWindows(windowIds: string[]): Promise<WindowApiResponse<any>> {
    console.log('📦 Archiving windows:', windowIds);
    
    try {
      const response = await apiClient.post<any>('/api/admin/submission-windows', {
        window_ids: windowIds.map(id => parseInt(id)),
        action: 'archive'
      });
      
      if (response.success) {
        return {
          success: true,
          message: `${windowIds.length} windows archived successfully`,
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to archive windows',
        status: response.status || 500
      };

    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to archive windows',
        status: 500
      };
    }
  },



  // GET /api/admin/submission-windows/stats - Get window statistics (operations admin) - NOT IMPLEMENTED IN BACKEND
  async getWindowStats(): Promise<WindowApiResponse<any>> {
    console.log('⚠️ Window stats not implemented in backend');
    
    return {
      success: false,
      message: 'Window stats not implemented in backend',
      status: 501
    };

  },

};














/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                               STUDENT WINDOW API                             *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

// Student Window Management APIs
export const studentWindowApi = {



  // GET /api/student/submission-windows - Get student's available proposal windows
  async getWindows(): Promise<WindowApiResponse<ProposalWindow[]>> {
    const response = await apiClient.get<any>('/api/student/submission-windows');
    return transformWindowResponse(response);
  },





  // GET /api/student/submission-windows - Get available submission windows for students
  async getAvailableWindows(): Promise<WindowApiResponse<ProposalWindow[]>> {
    try {
      console.log('🔍 Fetching available submission windows for student');
      
      // Raw backend returns shape: { data: { windows: [...] }, status, status_code }
      const response = await apiClient.get<any>('/api/student/submission-windows');
      
      console.log('📥 Raw student windows API response:', response);
      
      if (response.success && response.data) {
        // Normalize different possible payload shapes
        const rawWindows = Array.isArray(response.data)
          ? response.data
          : response.data?.windows || response.data?.data?.windows || [];

        const windowsData: ProposalWindow[] = (rawWindows as any[]).map((w) => {
          const start = w.start_date || w.startDate || '';
          const end = w.deadline || w.end_date || w.deadlineDate || '';
          const createdAt = w.created_at || w.createdAt || '';

          // Coerce to ISO if not already
          const startIso = start ? new Date(start).toISOString() : '';
          const endIso = end ? new Date(end).toISOString() : '';
          const createdAtIso = createdAt ? new Date(createdAt).toISOString() : '';

          const status = getWindowStatus(startIso, endIso);

          return {
            id: (w.window_id ?? w.id ?? '').toString(),
            title: w.title || '',
            description: w.description,
            startDate: startIso,
            deadline: endIso,
            status: status as 'active' | 'inactive' | 'upcoming' | 'expired',
            school: w.school ?? '',
            program: w.program ?? '',
            yearOfStudy: w.year ?? w.yearOfStudy ?? '',
            createdBy: w.created_by || w.createdBy || '',
            createdAt: createdAtIso,
            cohortId: w.cohort_id?.toString() || '',
            updatedAt: w.updated_at || w.updatedAt || createdAtIso,
            maxSubmissions: w.max_submissions || w.maxSubmissions,
            currentSubmissions: w.current_submissions || w.currentSubmissions || 0,
          } as ProposalWindow;
        });

        console.log('📥 Student windows normalized:', {
          count: windowsData.length,
        });

        return {
          success: true,
          data: windowsData,
          message: response.message || response.data?.status || 'Windows retrieved successfully',
          status: response.status || response.data?.status_code || 200
        };
      }

      return {
        success: false,
        message: response.message || 'Failed to fetch submission windows',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error fetching student submission windows:', error);
      
      // If the API endpoint doesn't exist (404), try to use admin windows as fallback
      if (error instanceof Error && error.message.includes('404')) {
        console.warn('⚠️ Student submission windows API not implemented yet, trying admin windows as fallback');
        try {
          // Use system admin windows API as fallback
          const adminResponse = await systemAdminWindowApi.getWindows();
          
          if (adminResponse.success && adminResponse.data && Array.isArray(adminResponse.data)) {
            // Transform admin windows to student format
            const studentWindows: ProposalWindow[] = adminResponse.data.map(window => ({
              id: window.id,
              title: window.title,
              description: window.description,
              startDate: window.startDate,
              deadline: window.deadline,
              status: getWindowStatus(window.startDate, window.deadline) as 'active' | 'inactive' | 'upcoming' | 'expired',
              school: window.school,
              program: window.program,
              yearOfStudy: window.yearOfStudy,
              createdBy: window.createdBy,
              createdAt: window.createdAt,
              cohortId: window.cohortId,
              updatedAt: window.updatedAt,
              maxSubmissions: window.maxSubmissions,
              currentSubmissions: window.currentSubmissions,
            }));
            
            return {
              success: true,
              data: studentWindows,
              message: 'Windows retrieved from admin API (student API not available)',
              status: 200
            };

          }


        } catch (fallbackError) {

          console.error('❌ Fallback to admin windows also failed:', fallbackError);

        }
        
        // If fallback also fails, return mock data for development
        console.warn('⚠️ All APIs failed, returning mock data for development');
        const mockWindows: ProposalWindow[] = [
          {
            id: '1',
            title: 'Fall 2024 Research Proposals',
            description: 'Main submission window for Fall 2024 research projects',
            startDate: '2024-09-01T00:00:00Z',
            deadline: '2024-12-15T23:59:59Z',
            status: 'active',
            school: 'Computer Science',
            program: 'Undergraduate',
            yearOfStudy: 'All',
            createdBy: 'Operations Admin',
            createdAt: '2024-08-01T00:00:00Z',
            cohortId: '1',
            updatedAt: '2024-08-01T00:00:00Z',
            maxSubmissions: 100,
            currentSubmissions: 25,
          },
          {
            id: '2',
            title: 'Spring 2025 Early Submission',
            description: 'Early submission window for Spring 2025 projects',
            startDate: '2025-01-15T00:00:00Z',
            deadline: '2025-04-30T23:59:59Z',
            status: 'upcoming',
            school: 'Engineering',
            program: 'Graduate',
            yearOfStudy: 'All',
            createdBy: 'Operations Admin',
            createdAt: '2024-08-01T00:00:00Z',
            cohortId: '2',
            updatedAt: '2024-08-01T00:00:00Z',
            maxSubmissions: 50,
            currentSubmissions: 0,
          }
        ];
        
        return {
          success: true,
          data: mockWindows,
          message: 'Using mock data (APIs not implemented)',
          status: 200
        };

      }
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch submission windows',
        status: 500
      };

    }


  },






  // GET /api/student/submission-windows/{id} - Get specific submission window details
  async getWindowById(windowId: string): Promise<WindowApiResponse<ProposalWindow>> {

    try {

      console.log(`🔍 Fetching submission window ${windowId} for student`);
      
      const response = await apiClient.get<ProposalWindow>(`/api/student/submission-windows/${windowId}`);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.message || 'Window retrieved successfully',
          status: response.status || 200
        };
      }

      return {
        success: false,
        message: response.message || 'Failed to fetch submission window',
        status: response.status || 500
      };


    } catch (error) {

      console.error(`❌ Error fetching submission window ${windowId}:`, error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch submission window',
        status: 500
      };

    }


  },





  // GET /api/student/submission-windows/active - Get currently active submission windows
  async getActiveWindows(): Promise<WindowApiResponse<ProposalWindow[]>> {


    try {

      console.log('🔍 Fetching active submission windows for student');
      
      const response = await apiClient.get<ProposalWindow[]>('/api/student/submission-windows/active');
      
      if (response.success && response.data) {
        console.log('📥 Active windows API Response:', {
          success: response.success,
          status: response.status,
          message: response.message,
          activeWindowsCount: response.data.length
        });

        return {
          success: true,
          data: response.data,
          message: response.message || 'Active windows retrieved successfully',
          status: response.status || 200
        };
      }

      return {
        success: false,
        message: response.message || 'Failed to fetch active submission windows',
        status: response.status || 500
      };


    } catch (error) {

      console.error('❌ Error fetching active submission windows:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch active submission windows',
        status: 500
      };

    }


  }
};






// =====================================================
//                    LEGACY EXPORTS
// =====================================================

// For backward compatibility, export the old adminWindowApi as an alias
export const adminWindowApi = systemAdminWindowApi;