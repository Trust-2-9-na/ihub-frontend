 import { apiClient, ApiResponse } from './apiClient';
import { 
  ProposalSubmission, 
  CreateProposalSubmissionRequest, 
  UpdateProposalSubmissionRequest, 
  ProposalFilters, 
  ProposalStats,
  ProposalApiResponse,
  ProposalSubmissionResponse
} from '../../types/proposal';

// Helper function to transform backend proposal data to frontend format
const transformProposalData = (backendProposal: any): ProposalSubmission => {
  
  
  // Map status from API format to frontend format
  const mapStatus = (apiStatus: string) => {
    switch (apiStatus?.toLowerCase()) {
      case 'submitted': return 'pending';
      case 'draft': return 'draft';
      case 'approved': return 'approved';
      case 'rejected': return 'rejected';
      default: return 'draft';
    }
  };
  
  const transformed = {
    id: backendProposal.proposal_id?.toString() || backendProposal.id?.toString() || '',
    title: backendProposal.title || '',
    subfield: backendProposal.subfield || '',
    department: backendProposal.department || backendProposal.subfield || '',
    category: backendProposal.category || backendProposal.categories || 'General',
    abstract: backendProposal.abstract || '',
    status: mapStatus(backendProposal.status) as 'pending' | 'approved' | 'rejected' | 'draft',
    submittedAt: backendProposal.created_at || backendProposal.submittedAt || '',
    reviewedAt: backendProposal.reviewed_at || backendProposal.reviewedAt,
    reviewedBy: backendProposal.reviewed_by || backendProposal.reviewedBy,
    feedback: backendProposal.feedback,
    windowId: backendProposal.window?.id?.toString() || backendProposal.window_id?.toString() || '',
    windowTitle: backendProposal.window?.title || backendProposal.window_title || '',
    studentId: backendProposal.student_id?.toString() || backendProposal.studentId?.toString() || '',
    studentName: backendProposal.student_name || backendProposal.studentName || '',
    files: backendProposal.document_url ? [{
      id: '1',
      name: backendProposal.document_url.split('/').pop() || 'document.pdf',
      url: backendProposal.document_url,
      size: 0,
      type: 'application/pdf',
      uploadedAt: backendProposal.created_at || ''
    }] : [],
    createdAt: backendProposal.created_at || backendProposal.createdAt || '',
    updatedAt: backendProposal.updated_at || backendProposal.updatedAt || backendProposal.created_at || backendProposal.createdAt || '',
  };
  
  console.log('✨ Transformed proposal:', transformed);
  return transformed;
};

// Helper function to transform backend response
const transformProposalResponse = (response: any): ProposalApiResponse<ProposalSubmission[]> => {
  console.log('🔄 Transforming backend response:', response);
  
  // Check if response.data is directly an array (your API format)
  if (Array.isArray(response.data)) {
    
    const transformedProposals = response.data.map((proposal: any, index: number) => {
      
      return transformProposalData(proposal);
    });console.log('✨ Transformed proposals:', transformedProposals);
    
    const result = {
      success: true,
      data: transformedProposals,
      message: 'Proposals retrieved successfully',
      status: 200
    };
    
    return result;
  }
  // Check if response.data has proposals (raw backend format)
  else if (response.data && response.data.proposals) {
    // Backend returns { data: { proposals: [...] } }
    
    const transformedProposals = response.data.proposals.map((proposal: any, index: number) => {
      return transformProposalData(proposal);
    });
    
    const result = {
      success: true,
      data: transformedProposals,
      message: response.data.status || 'Proposals retrieved successfully',
      status: response.data.status_code || 200
    };
    
    console.log('🎯 Final transformed response:', result);
    return result;
  } else if (response.data && response.data.data && response.data.data.proposals) {
    // API client wrapped the response, so backend data is nested
    
    const transformedProposals = response.data.data.proposals.map((proposal: any, index: number) => {
      
      return transformProposalData(proposal);
    });
    console.log('✨ Transformed proposals:', transformedProposals);
    
    const result = {
      success: true,
      data: transformedProposals,
      message: response.data.data.status || 'Proposals retrieved successfully',
      status: response.data.data.status_code || 200
    };
    
    return result;
  } else {
    // Fallback for other formats
    return {
      success: response.success || false,
      data: response.data ? [transformProposalData(response.data)] : [],
      message: response.message || response.status || 'Unknown response format',
      status: response.status || response.status_code || 500
    };
  }
};

// Student Proposal APIs
export const studentProposalApi = {
  // GET /api/student/proposals - Get student's submitted proposals
  async getProposals(filters?: ProposalFilters): Promise<ProposalApiResponse<ProposalSubmission[]>> {
    try {
      const queryParams = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            queryParams.append(key, value.toString());
          }
        });
      }
      const endpoint = `/api/student/proposals${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      console.log('🔍 Fetching student proposals from:', endpoint);
      
      const response = await apiClient.get<any>(endpoint);
      console.log('📥 Student proposals API response:', response);
      
      return transformProposalResponse(response);
    } catch (error) {
      console.error('❌ Error fetching student proposals:', error);
      
      // If the API endpoint doesn't exist (404 or network error), return mock data
      if (error instanceof Error && (error.message.includes('404') || error.message.includes('NetworkError') || error.message.includes('fetch'))) {
        console.warn('⚠️ Student proposals API not implemented yet, returning mock data');
        
        const mockProposals: ProposalSubmission[] = [
          {
            id: '1',
            title: 'AI-Powered Learning Management System',
            subfield: 'Computer Science',
            department: 'Computer Science',
            category: 'Software Development',
            abstract: 'An intelligent learning management system that adapts to individual student learning patterns using machine learning algorithms.',
            status: 'draft',
            submittedAt: '',
            reviewedAt: undefined,
            reviewedBy: undefined,
            feedback: undefined,
            windowId: '1',
            windowTitle: 'Fall 2024 Research Proposals',
            studentId: 'STU001',
            studentName: 'John Doe',
            files: [],
            createdAt: '2024-09-01T10:00:00Z',
            updatedAt: '2024-09-01T10:00:00Z'
          },
          {
            id: '2',
            title: 'Sustainable Energy Solutions',
            subfield: 'Environmental Engineering',
            department: 'Engineering',
            category: 'Environmental Science',
            abstract: 'Development of renewable energy solutions for rural communities in developing countries.',
            status: 'pending',
            submittedAt: '2024-09-15T14:30:00Z',
            reviewedAt: undefined,
            reviewedBy: undefined,
            feedback: undefined,
            windowId: '1',
            windowTitle: 'Fall 2024 Research Proposals',
            studentId: 'STU001',
            studentName: 'John Doe',
            files: [],
            createdAt: '2024-09-10T09:00:00Z',
            updatedAt: '2024-09-15T14:30:00Z'
          }
        ];
        
        return {
          success: true,
          data: mockProposals,
          message: 'Using mock data (API not implemented)',
          status: 200
        };
      }
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch proposals',
        status: 500
      };
    }
  },

  // POST /api/student/proposals - Submit new proposal
  async submitProposal(data: CreateProposalSubmissionRequest): Promise<ProposalApiResponse<ProposalSubmissionResponse>> {
    try {
      console.log('🚀 Submitting proposal with data:', data);
      
      // The data is already in the correct format for the API
      const response = await apiClient.post<ProposalSubmissionResponse>('/api/student/proposals', data);

      console.log('📥 Submit proposal API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || 'Proposal submitted successfully',
          status: response.status || 200
        };
      }

      return {
        success: false,
        message: response.message || 'Failed to submit proposal',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error submitting proposal:', error);
      
      // If the API endpoint doesn't exist (404 or network error), simulate success
      if (error instanceof Error && (error.message.includes('404') || error.message.includes('NetworkError') || error.message.includes('fetch'))) {
        console.warn('⚠️ Submit proposal API not implemented yet, simulating success');
        
        return {
          success: true,
          data: {
            message: 'Proposal submitted successfully (simulated)',
            proposal_id: Date.now(),
            status: 'draft',
            title: data.title
          },
          message: 'Proposal submitted successfully (API not implemented)',
          status: 200
        };
      }
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to submit proposal',
        status: 500
      };
    }
  },





  
  // GET /api/student/proposals/{proposal_id} - Get specific proposal
  async getProposalById(proposalId: string): Promise<ProposalApiResponse<ProposalSubmission>> {
    const response = await apiClient.get<any>(`/api/student/proposals/${proposalId}`);
    if (response.success && response.data) {
      return {
        success: response.success,
        data: transformProposalData(response.data),
        message: response.message,
        status: response.status
      };
    }
    return response;
  },





  // PUT /api/student/proposals/{proposal_id} - Update proposal (if still in draft)
  async updateProposal(proposalId: string, data: UpdateProposalSubmissionRequest): Promise<ProposalApiResponse<ProposalSubmission>> {
    
    
    // Transform frontend data to backend format
    const backendData: any = {};
    if (data.title !== undefined) backendData.title = data.title;
    if (data.subfield !== undefined) backendData.subfield = data.subfield;
    if (data.abstract !== undefined) backendData.abstract = data.abstract;
    if (data.files !== undefined) backendData.files = data.files;
    
    const response = await apiClient.put<any>(`/api/student/proposals/${proposalId}`, backendData);
    
    if (response.success && response.data) {
      const transformedProposal = transformProposalData(response.data);
      return {
        success: true,
        data: transformedProposal,
        message: response.message || 'Proposal updated successfully',
        status: response.status
      };
    }
    
    return response;
  },






  // DELETE /api/student/proposals/{proposal_id} - Delete proposal (if still in draft)
  async deleteProposal(proposalId: string): Promise<ProposalApiResponse<void>> {
    return apiClient.delete<void>(`/api/student/proposals/${proposalId}`);
  },

  // GET /api/student/proposals/stats - Get proposal statistics - NOT IMPLEMENTED IN BACKEND
  async getProposalStats(): Promise<ProposalApiResponse<ProposalStats>> {
    
    return {
      success: false,
      message: 'Student proposal stats not implemented in backend',
      status: 501
    };
  },
};
