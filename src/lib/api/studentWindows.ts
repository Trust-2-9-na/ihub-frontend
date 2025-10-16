// Student Submission Windows API
import { apiClient } from './apiClient';

export interface StudentSubmissionWindow {
  id: string;
  title: string;
  description?: string;
  startDate: string;
  deadline: string;
  status: 'upcoming' | 'active' | 'closed';
  school?: string;
  program?: string;
  yearOfStudy?: string;
  createdBy: string;
  createdAt: string;
  requirements?: string[];
}

export interface StudentWindowApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
}

// Student Window Management APIs
export const studentWindowApi = {
  // GET /api/student/submission-windows - Get available submission windows for students
  async getAvailableWindows(): Promise<StudentWindowApiResponse<StudentSubmissionWindow[]>> {
    try {
      console.log('🔍 Fetching available submission windows for student');
      
      const response = await apiClient.get<StudentSubmissionWindow[]>('/api/student/submission-windows');
      
      console.log('📥 Raw student windows API response:', response);
      
      if (response.success && response.data) {
        // Ensure data is an array
        const windowsData = Array.isArray(response.data) ? response.data : [];
        
        console.log('📥 Student windows API Response:', {
          success: response.success,
          status: response.status,
          message: response.message,
          windowsCount: windowsData.length,
          dataType: Array.isArray(response.data) ? 'array' : typeof response.data
        });

        return {
          success: true,
          data: windowsData,
          message: response.message || 'Windows retrieved successfully',
          status: response.status || 200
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
          // Import admin windows API as fallback
          const { adminWindowApi } = await import('./adminWindows');
          const adminResponse = await adminWindowApi.getWindows();
          
          if (adminResponse.success && adminResponse.data && Array.isArray(adminResponse.data)) {
            // Transform admin windows to student format
            const studentWindows: StudentSubmissionWindow[] = adminResponse.data.map(window => ({
              id: window.id,
              title: window.title,
              description: window.description,
              startDate: window.startDate,
              deadline: window.deadline,
              status: getWindowStatus(window.startDate, window.deadline),
              school: window.school,
              program: window.program,
              yearOfStudy: window.yearOfStudy,
              createdBy: window.createdBy,
              createdAt: window.createdAt,
              requirements: window.requirements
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
        const mockWindows: StudentSubmissionWindow[] = [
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
            requirements: [
              'Project proposal document (PDF)',
              'Technical specifications',
              'Timeline and milestones',
              'Budget estimation'
            ]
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
            requirements: [
              'Project proposal document (PDF)',
              'Technical specifications',
              'Timeline and milestones',
              'Budget estimation',
              'Risk assessment'
            ]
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
  async getWindowById(windowId: string): Promise<StudentWindowApiResponse<StudentSubmissionWindow>> {
    try {
      console.log(`🔍 Fetching submission window ${windowId} for student`);
      
      const response = await apiClient.get<StudentSubmissionWindow>(`/api/student/submission-windows/${windowId}`);
      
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
  async getActiveWindows(): Promise<StudentWindowApiResponse<StudentSubmissionWindow[]>> {
    try {
      console.log('🔍 Fetching active submission windows for student');
      
      const response = await apiClient.get<StudentSubmissionWindow[]>('/api/student/submission-windows/active');
      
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
export function isWindowAcceptingSubmissions(window: StudentSubmissionWindow): boolean {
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
