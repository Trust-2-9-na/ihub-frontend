import { apiClient, ApiResponse } from './apiClient';
import { 
  ProposalWindow, 
  CreateProposalWindowRequest, 
  UpdateProposalWindowRequest, 
  WindowFilters, 
  WindowStats,
  WindowApiResponse 
} from '../../types/window';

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
  };
  
  console.log('✨ Transformed window:', transformed);
  return transformed;
};

// Helper function to transform backend response
const transformWindowResponse = (response: any): WindowApiResponse<ProposalWindow[]> => {
  console.log('🔄 Transforming backend response:', response);
  
  // Check if response.data has windows (raw backend format)
  if (response.data && response.data.windows) {
    // Backend returns { data: { windows: [...] } }
    console.log('📊 Found windows in response.data.windows:', response.data.windows);
    console.log('📊 Windows array length:', response.data.windows.length);
    console.log('📊 First window:', response.data.windows[0]);
    
    const transformedWindows = response.data.windows.map((window: any, index: number) => {
      console.log(`🔄 Transforming window ${index}:`, window);
      return transformWindowData(window);
    });
    console.log('✨ Transformed windows:', transformedWindows);
    
    const result = {
      success: true,
      data: transformedWindows,
      message: response.data.status || 'Windows retrieved successfully',
      status: response.data.status_code || 200
    };
    
    console.log('🎯 Final transformed response:', result);
    return result;
  } else if (response.data && response.data.data && response.data.data.windows) {
    // API client wrapped the response, so backend data is nested
    console.log('📊 Found windows in response.data.data.windows:', response.data.data.windows);
    console.log('📊 Windows array length:', response.data.data.windows.length);
    console.log('📊 First window:', response.data.data.windows[0]);
    
    const transformedWindows = response.data.data.windows.map((window: any, index: number) => {
      console.log(`🔄 Transforming window ${index}:`, window);
      return transformWindowData(window);
    });
    console.log('✨ Transformed windows:', transformedWindows);
    
    const result = {
      success: true,
      data: transformedWindows,
      message: response.data.data.status || 'Windows retrieved successfully',
      status: response.data.data.status_code || 200
    };
    
    console.log('🎯 Final transformed response:', result);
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

// Supervisor Window APIs
export const supervisorWindowApi = {
  // GET /api/supervisor/submission-windows - Get supervisor's proposal windows
  async getWindows(filters?: WindowFilters): Promise<WindowApiResponse<ProposalWindow[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/supervisor/submission-windows${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformWindowResponse(response);
  },

  // POST /api/supervisor/submission-windows - Create new proposal window (supervisor)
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
      const response = await apiClient.post<any>('/api/supervisor/submission-windows', backendData);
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
        message: response.message || response.data?.status || 'Failed to create proposal window',
        status: response.status || response.data?.status_code || 500
      };
    } catch (error) {
      console.error('❌ Error creating window:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create proposal window',
        status: 500
      };
    }
  },

  // GET /api/supervisor/submission-windows/{window_id} - Get specific window (supervisor)
  async getWindowById(windowId: string): Promise<WindowApiResponse<ProposalWindow>> {
    const response = await apiClient.get<any>(`/api/supervisor/submission-windows/${windowId}`);
    if (response.data) {
      return {
        success: response.success,
        data: transformWindowData(response.data),
        message: response.message,
        status: response.status
      };
    }
    return response;
  },

  // PUT /api/supervisor/submission-windows/{window_id} - Update window (supervisor)
  async updateWindow(windowId: string, data: UpdateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('🔄 Updating proposal window with data:', data);
    
    // Transform frontend data to backend format
    const backendData: any = {};
    if (data.title !== undefined) backendData.title = data.title;
    if (data.startDate !== undefined) backendData.start_date = data.startDate;
    if (data.deadline !== undefined) backendData.deadline = data.deadline;
    if (data.status !== undefined) backendData.status = data.status;
    if (data.description !== undefined) backendData.description = data.description;
    if (data.maxSubmissions !== undefined) backendData.max_submissions = data.maxSubmissions;
    
    console.log('🔄 Transformed update data for backend:', backendData);
    const response = await apiClient.put<any>(`/api/supervisor/submission-windows/${windowId}`, backendData);
    
    if (response.success && response.data) {
      const transformedWindow = transformWindowData(response.data);
      return {
        success: true,
        data: transformedWindow,
        message: response.message || 'Proposal window updated successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // DELETE /api/supervisor/submission-windows/{window_id} - Delete single window (supervisor)
  async deleteWindow(windowId: string): Promise<WindowApiResponse<void>> {
    return apiClient.delete<void>(`/api/supervisor/submission-windows/${windowId}`);
  },

  // DELETE /api/supervisor/submission-windows - Delete multiple windows (supervisor)
  async deleteWindows(windowIds: string[]): Promise<WindowApiResponse<any>> {
    console.log('🗑️ Deleting proposal windows with IDs:', windowIds);
    console.log('🌐 Making DELETE request to: /api/supervisor/submission-windows');
    
    // Convert string IDs to numbers
    const numericIds = windowIds.map(id => parseInt(id, 10));
    console.log('📤 Request body:', { window_ids: numericIds });
    
    try {
      const response = await apiClient.request<any>('/api/supervisor/submission-windows', {
        method: 'DELETE',
        body: { window_ids: numericIds }
      });
      
      console.log('📥 Delete windows response:', response);
      return response;
    } catch (error) {
      console.error('❌ Delete windows error:', error);
      throw error;
    }
  },

  // GET /api/supervisor/submission-windows/stats - Get window statistics (supervisor)
  async getWindowStats(): Promise<WindowApiResponse<WindowStats>> {
    return apiClient.get<WindowStats>('/api/supervisor/submission-windows/stats');
  },
};

// Student Window APIs
export const studentWindowApi = {
  // GET /api/student/submission-windows - Get student's available proposal windows
  async getWindows(): Promise<WindowApiResponse<ProposalWindow[]>> {
    const response = await apiClient.get<any>('/api/student/submission-windows');
    return transformWindowResponse(response);
  },

  // GET /api/student/submission-windows/{window_id} - Get specific window (student)
  async getWindowById(windowId: string): Promise<WindowApiResponse<ProposalWindow>> {
    const response = await apiClient.get<any>(`/api/student/submission-windows/${windowId}`);
    if (response.data) {
      return {
        success: response.success,
        data: transformWindowData(response.data),
        message: response.message,
        status: response.status
      };
    }
    return response;
  },
};
