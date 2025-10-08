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
  return {
    id: backendWindow.id?.toString() || '',
    title: backendWindow.title || '',
    description: backendWindow.description || '',
    startDate: backendWindow.start_date || backendWindow.startDate || '',
    deadline: backendWindow.deadline || '',
    status: backendWindow.status || 'inactive',
    cohortId: backendWindow.cohort_id || backendWindow.cohortId || '',
    createdBy: backendWindow.created_by || backendWindow.createdBy || '',
    createdAt: backendWindow.created_at || backendWindow.createdAt || '',
    updatedAt: backendWindow.updated_at || backendWindow.updatedAt || '',
    maxSubmissions: backendWindow.max_submissions || backendWindow.maxSubmissions,
    currentSubmissions: backendWindow.current_submissions || backendWindow.currentSubmissions || 0,
  };
};

// Transform window response from backend format to frontend format
const transformWindowResponse = (response: any): WindowApiResponse<ProposalWindow[]> => {
  if (response.success && response.data) {
    const windows = Array.isArray(response.data) 
      ? response.data.map(transformWindowData)
      : [transformWindowData(response.data)];
    
    return {
      success: true,
      data: windows,
      message: response.message || 'Windows fetched successfully',
      status: response.status || 200
    };
  }
  
  return {
    success: false,
    data: [],
    message: response.message || 'Failed to fetch windows',
    status: response.status || 500
  };
};

// Admin Window APIs
export const adminWindowApi = {
  // GET /api/admin/submission-windows - Get all proposal windows (admin)
  async getWindows(filters?: WindowFilters): Promise<WindowApiResponse<ProposalWindow[]>> {
    console.log('🔄 Fetching admin windows with filters:', filters);
    
    try {
      const params = new URLSearchParams();
      if (filters?.search) params.append('search', filters.search);
      if (filters?.status) params.append('status', filters.status);
      
      const response = await apiClient.get<any>(`/api/admin/submission-windows?${params.toString()}`);
      console.log('📥 Admin windows response:', response);
      
      return transformWindowResponse(response);
    } catch (error) {
      console.error('❌ Error fetching admin windows:', error);
      return {
        success: false,
        data: [],
        message: error instanceof Error ? error.message : 'Failed to fetch windows',
        status: 500
      };
    }
  },

  // POST /api/admin/submission-windows - Create new proposal window (admin)
  async createWindow(data: CreateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('🚀 Creating proposal window with data:', data);
    
    // Transform frontend data to backend format
    const backendData = {
      title: data.title,
      start_date: data.startDate,
      deadline: data.deadline,
    };
    
    console.log('🔄 Transformed data for backend:', backendData);
    
    try {
      const response = await apiClient.post<any>('/api/admin/submission-windows', backendData);
      console.log('📥 Create window response:', response);
      
      // The apiClient wraps the response, so we need to check response.success first
      if (response.success && response.data) {
        // Check if the backend response indicates success (status_code 201)
        if (response.data.status_code === 201) {
          // Transform the created window data from the response structure
          const transformedWindow = transformWindowData(response.data.data);
          console.log('✨ Transformed created window:', transformedWindow);
          
          return {
            success: true,
            data: transformedWindow,
            message: response.data.status || 'Proposal window created successfully',
            status: response.data.status_code
          };
        }
        
        // If we have data but no explicit success indicator, still try to process it
        if (response.data.data) {
          const transformedWindow = transformWindowData(response.data.data);
          console.log('✨ Transformed created window (fallback):', transformedWindow);
          
          return {
            success: true,
            data: transformedWindow,
            message: response.data.status || 'Proposal window created successfully',
            status: response.data.status_code || 200
          };
        }
      }
      
      return {
        success: false,
        data: null as any,
        message: response.message || 'Failed to create proposal window',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error creating window:', error);
      return {
        success: false,
        data: null as any,
        message: error instanceof Error ? error.message : 'Failed to create proposal window',
        status: 500
      };
    }
  },

  // PUT /api/admin/submission-windows/:id - Update proposal window (admin)
  async updateWindow(windowId: string, data: UpdateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('🔄 Updating window:', windowId, 'with data:', data);
    
    // Transform frontend data to backend format
    const backendData = {
      title: data.title,
      start_date: data.startDate,
      deadline: data.deadline,
    };
    
    try {
      const response = await apiClient.put<any>(`/api/admin/submission-windows/${windowId}`, backendData);
      console.log('📥 Update window response:', response);
      
      if (response.success && response.data) {
        const transformedWindow = transformWindowData(response.data.data || response.data);
        console.log('✨ Transformed updated window:', transformedWindow);
        
        return {
          success: true,
          data: transformedWindow,
          message: response.data.status || 'Proposal window updated successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        data: null as any,
        message: response.message || 'Failed to update proposal window',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error updating window:', error);
      return {
        success: false,
        data: null as any,
        message: error instanceof Error ? error.message : 'Failed to update proposal window',
        status: 500
      };
    }
  },

  // DELETE /api/admin/submission-windows/:id - Delete proposal window (admin)
  async deleteWindow(windowId: string): Promise<WindowApiResponse<boolean>> {
    console.log('🗑️ Deleting window:', windowId);
    
    try {
      const response = await apiClient.delete<any>(`/api/admin/submission-windows/${windowId}`);
      console.log('📥 Delete window response:', response);
      
      if (response.success) {
        return {
          success: true,
          data: true,
          message: 'Proposal window deleted successfully',
          status: 200
        };
      }
      
      return {
        success: false,
        data: false,
        message: response.message || 'Failed to delete proposal window',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error deleting window:', error);
      return {
        success: false,
        data: false,
        message: error instanceof Error ? error.message : 'Failed to delete proposal window',
        status: 500
      };
    }
  },

  // DELETE /api/admin/submission-windows/bulk - Delete multiple proposal windows (admin)
  async deleteWindows(windowIds: string[]): Promise<WindowApiResponse<boolean>> {
    console.log('🗑️ Bulk deleting windows:', windowIds);
    
    try {
      const response = await apiClient.post<any>('/api/admin/submission-windows/bulk-delete', {
        window_ids: windowIds
      });
      console.log('📥 Bulk delete windows response:', response);
      
      if (response.success) {
        return {
          success: true,
          data: true,
          message: `${windowIds.length} proposal windows deleted successfully`,
          status: 200
        };
      }
      
      return {
        success: false,
        data: false,
        message: response.message || 'Failed to delete proposal windows',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error bulk deleting windows:', error);
      return {
        success: false,
        data: false,
        message: error instanceof Error ? error.message : 'Failed to delete proposal windows',
        status: 500
      };
    }
  }
};
