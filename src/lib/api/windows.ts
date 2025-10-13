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

  // POST /api/supervisor/submission-windows - Create new proposal window (supervisor) - NOT IMPLEMENTED IN BACKEND
  async createWindow(data: CreateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('⚠️ Supervisor window creation not implemented in backend:', data);
    
    return {
      success: false,
      data: undefined,
      message: 'Supervisor window creation not implemented in backend',
      status: 501
    };
  },

  // GET /api/supervisor/submission-windows/{window_id} - Get specific window (supervisor) - NOT IMPLEMENTED IN BACKEND
  async getWindowById(windowId: string): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('⚠️ Get supervisor window by ID not implemented in backend:', windowId);
    
    return {
      success: false,
      data: undefined,
      message: 'Get supervisor window by ID not implemented in backend',
      status: 501
    };
  },

  // PUT /api/supervisor/submission-windows/{window_id} - Update window (supervisor) - NOT IMPLEMENTED IN BACKEND
  async updateWindow(windowId: string, data: UpdateProposalWindowRequest): Promise<WindowApiResponse<ProposalWindow>> {
    console.log('⚠️ Update supervisor window not implemented in backend:', { windowId, data });
    
    return {
      success: false,
      data: undefined,
      message: 'Update supervisor window not implemented in backend',
      status: 501
    };
  },

  // DELETE /api/supervisor/submission-windows/{window_id} - Delete single window (supervisor) - NOT IMPLEMENTED IN BACKEND
  async deleteWindow(windowId: string): Promise<WindowApiResponse<void>> {
    console.log('⚠️ Delete supervisor window not implemented in backend:', windowId);
    
    return {
      success: false,
      message: 'Delete supervisor window not implemented in backend',
      status: 501
    };
  },

  // DELETE /api/supervisor/submission-windows - Delete multiple windows (supervisor) - NOT IMPLEMENTED IN BACKEND
  async deleteWindows(windowIds: string[]): Promise<WindowApiResponse<any>> {
    console.log('⚠️ Delete supervisor windows not implemented in backend:', windowIds);
    
    return {
      success: false,
      message: 'Delete supervisor windows not implemented in backend',
      status: 501
    };
  },

  // GET /api/supervisor/submission-windows/stats - Get window statistics (supervisor) - NOT IMPLEMENTED IN BACKEND
  async getWindowStats(): Promise<WindowApiResponse<WindowStats>> {
    console.log('⚠️ Supervisor window stats not implemented in backend');
    
    return {
      success: false,
      message: 'Supervisor window stats not implemented in backend',
      status: 501
    };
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
