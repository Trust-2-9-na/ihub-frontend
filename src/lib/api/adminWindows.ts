import { apiClient } from './apiClient';
import { 
  ProposalWindow, 
  CreateProposalWindowRequest, 
  UpdateProposalWindowRequest, 
  WindowFilters, 
  WindowApiResponse 
} from '../../types/window';

// Transform window data from backend format to frontend format
const transformWindowData = (backendWindow: any): ProposalWindow => {
  console.log('🔄 Transforming admin window:', backendWindow);
  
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
    id: backendWindow.window_id?.toString() || '',
    title: backendWindow.title || '',
    description: backendWindow.description || '',
    startDate: backendWindow.start_date || '',
    deadline: backendWindow.deadline || '',
    status: status as 'active' | 'inactive' | 'upcoming' | 'expired',
    cohortId: backendWindow.cohort_id || backendWindow.cohortId || '',
    createdBy: backendWindow.created_by || '',
    createdAt: backendWindow.created_at || '',
    updatedAt: backendWindow.updated_at || '',
    maxSubmissions: backendWindow.max_submissions || backendWindow.maxSubmissions,
    currentSubmissions: backendWindow.current_submissions || backendWindow.currentSubmissions || 0,
    school: backendWindow.school || '',
    program: backendWindow.program || '',
    yearOfStudy: backendWindow.year || '',
  };
  
  console.log('✨ Transformed admin window:', transformed);
  return transformed;
};







// Admin Window Management APIs - UPDATED TO MATCH BACKEND
export const adminWindowApi = {
  // GET /api/admin/submission-windows - Get all proposal windows (admin) - MATCHES BACKEND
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











  // POST /api/admin/submission-windows - Create new proposal window (admin) - MATCHES BACKEND
  async createWindow(data: CreateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('🚀 Creating admin proposal window with data:', data);
    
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













  // PUT /api/admin/submission-windows/{id} - Update proposal window (admin) - MATCHES BACKEND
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
      console.log('📥 Update window response:', response);
      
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







  // DELETE /api/admin/submission-windows - Delete proposal window (admin) - PERMANENT DELETE
  async deleteWindow(windowId: string): Promise<WindowApiResponse<void>> {
    console.log('🗑️ Permanently deleting window:', windowId);
    
    try {
      const response = await apiClient.delete<any>('/api/admin/submission-windows', {
        body: {
          window_ids: [parseInt(windowId)],
          action: 'delete'
        }
      });
      
      console.log('📥 Delete window response:', response);
      
      if (response.success) {
        return {
          success: true,
          message: 'Window permanently deleted successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to delete window',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error deleting window:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete window',
        status: 500
      };
    }
  },

  // POST /api/admin/submission-windows - Archive proposal window (admin) - SEND TO TRASH
  async archiveWindow(windowId: string): Promise<WindowApiResponse<void>> {
    console.log('📦 Archiving window:', windowId);
    
    try {
      const response = await apiClient.delete<any>('/api/admin/submission-windows', {
        body: {
          window_ids: [parseInt(windowId)],
          action: 'archive'
        }
      });
      
      console.log('📥 Archive window response:', response);
      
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
      console.error('❌ Error archiving window:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to archive window',
        status: 500
      };
    }
  },











  // POST /api/admin/submission-windows - Bulk delete multiple windows (admin) - PERMANENT DELETE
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










  // POST /api/admin/submission-windows - Bulk archive multiple windows (admin) - SEND TO TRASH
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






  // GET /api/admin/submission-windows/stats - Get window statistics (admin) - NOT IMPLEMENTED IN BACKEND
  async getWindowStats(): Promise<WindowApiResponse<any>> {
    console.log('⚠️ Window stats not implemented in backend');
    
    return {
      success: false,
      message: 'Window stats not implemented in backend',
      status: 501
    };
  },
};