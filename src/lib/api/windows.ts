import { apiClient, ApiResponse } from './apiClient';
import { 
  ProposalWindow, 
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
    const transformedWindows = response.data.windows.map((window: any, index: number) => {
      console.log(`🔄 Transforming window ${index}:`, window);
      return transformWindowData(window);
    });
    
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
    const transformedWindows = response.data.data.windows.map((window: any, index: number) => {
      return transformWindowData(window);
    });
    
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


// Student Window APIs
export const studentWindowApi = {
  // GET /api/student/submission-windows - Get student's available proposal windows
  async getWindows(): Promise<WindowApiResponse<ProposalWindow[]>> {
    const response = await apiClient.get<any>('/api/student/submission-windows');
    return transformWindowResponse(response);
  },
};
