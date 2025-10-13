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

  // POST /api/admin/submission-windows - Create new proposal window (admin) - MATCHES BACKEND
  async createWindow(data: CreateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('🚀 Creating admin proposal window with data:', data);
    
    try {
      // Transform frontend data to backend format
      const backendData = {
        title: data.title,
        description: data.description,
        start_date: data.startDate,
        deadline: data.deadline,
        max_submissions: data.maxSubmissions,
        cohort_id: data.cohortId
      };
      
      console.log('🔄 Transformed data for backend:', backendData);
      const response = await apiClient.post<any>('/api/admin/submission-windows', backendData);
      console.log('📥 Create window response:', response);
      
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
      console.error('❌ Error creating admin window:', error);
      return {
        success: false,
        data: undefined,
        message: error instanceof Error ? error.message : 'Failed to create proposal window',
        status: 500
      };
    }
  },

  // PUT /api/admin/submission-windows/{id} - Update proposal window (admin) - NOT IMPLEMENTED IN BACKEND
  async updateWindow(windowId: string, data: UpdateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('⚠️ Update window not implemented in backend:', { windowId, data });
    
    return {
      success: false,
      data: undefined,
      message: 'Update window not implemented in backend',
      status: 501
    };
  },

  // DELETE /api/admin/submission-windows/{id} - Delete proposal window (admin) - NOT IMPLEMENTED IN BACKEND
  async deleteWindow(windowId: string): Promise<WindowApiResponse<void>> {
    console.log('⚠️ Delete window not implemented in backend:', windowId);
    
    return {
      success: false,
      message: 'Delete window not implemented in backend',
      status: 501
    };
  },

  // POST /api/admin/submission-windows/bulk-delete - Delete multiple windows (admin) - NOT IMPLEMENTED IN BACKEND
  async deleteWindows(windowIds: string[]): Promise<WindowApiResponse<any>> {
    console.log('⚠️ Bulk delete windows not implemented in backend:', windowIds);
    
    return {
      success: false,
      message: 'Bulk delete windows not implemented in backend',
      status: 501
    };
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