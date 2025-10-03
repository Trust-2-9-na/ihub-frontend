import { apiClient, ApiResponse } from './apiClient';
import { 
  ProposalSubmission, 
  CreateProposalSubmissionRequest, 
  UpdateProposalSubmissionRequest, 
  ProposalFilters, 
  ProposalStats,
  ProposalApiResponse 
} from '../../types/proposal';

// Helper function to transform backend proposal data to frontend format
const transformProposalData = (backendProposal: any): ProposalSubmission => {
  console.log('🔄 Transforming individual proposal:', backendProposal);
  
  const transformed = {
    id: backendProposal.proposal_id?.toString() || backendProposal.id?.toString() || '',
    title: backendProposal.title || '',
    description: backendProposal.description || '',
    objectives: backendProposal.objectives || '',
    methodology: backendProposal.methodology || '',
    expectedOutcomes: backendProposal.expected_outcomes || backendProposal.expectedOutcomes || '',
    budget: backendProposal.budget || '',
    timeline: backendProposal.timeline || '',
    status: backendProposal.status || 'draft',
    submittedAt: backendProposal.submitted_at || backendProposal.submittedAt || '',
    reviewedAt: backendProposal.reviewed_at || backendProposal.reviewedAt,
    reviewedBy: backendProposal.reviewed_by || backendProposal.reviewedBy,
    feedback: backendProposal.feedback,
    windowId: backendProposal.window_id?.toString() || backendProposal.windowId?.toString() || '',
    windowTitle: backendProposal.window_title || backendProposal.windowTitle || '',
    studentId: backendProposal.student_id?.toString() || backendProposal.studentId?.toString() || '',
    studentName: backendProposal.student_name || backendProposal.studentName || '',
    files: backendProposal.files || [],
    createdAt: backendProposal.created_at || backendProposal.createdAt || '',
    updatedAt: backendProposal.updated_at || backendProposal.updatedAt || backendProposal.created_at || backendProposal.createdAt || '',
  };
  
  console.log('✨ Transformed proposal:', transformed);
  return transformed;
};

// Helper function to transform backend response
const transformProposalResponse = (response: any): ProposalApiResponse<ProposalSubmission[]> => {
  console.log('🔄 Transforming backend response:', response);
  
  // Check if response.data has proposals (raw backend format)
  if (response.data && response.data.proposals) {
    // Backend returns { data: { proposals: [...] } }
    console.log('📊 Found proposals in response.data.proposals:', response.data.proposals);
    console.log('📊 Proposals array length:', response.data.proposals.length);
    console.log('📊 First proposal:', response.data.proposals[0]);
    
    const transformedProposals = response.data.proposals.map((proposal: any, index: number) => {
      console.log(`🔄 Transforming proposal ${index}:`, proposal);
      return transformProposalData(proposal);
    });
    console.log('✨ Transformed proposals:', transformedProposals);
    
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
    console.log('📊 Found proposals in response.data.data.proposals:', response.data.data.proposals);
    console.log('📊 Proposals array length:', response.data.data.proposals.length);
    console.log('📊 First proposal:', response.data.data.proposals[0]);
    
    const transformedProposals = response.data.data.proposals.map((proposal: any, index: number) => {
      console.log(`🔄 Transforming proposal ${index}:`, proposal);
      return transformProposalData(proposal);
    });
    console.log('✨ Transformed proposals:', transformedProposals);
    
    const result = {
      success: true,
      data: transformedProposals,
      message: response.data.data.status || 'Proposals retrieved successfully',
      status: response.data.data.status_code || 200
    };
    
    console.log('🎯 Final transformed response:', result);
    return result;
  } else if (Array.isArray(response.data)) {
    // Backend returns { data: [...] }
    const transformedProposals = response.data.map(transformProposalData);
    return {
      success: true,
      data: transformedProposals,
      message: response.status || 'Proposals retrieved successfully',
      status: response.status_code || 200
    };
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
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/student/proposals${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformProposalResponse(response);
  },

  // POST /api/student/proposals - Submit new proposal
  async submitProposal(data: CreateProposalSubmissionRequest): Promise<ProposalApiResponse<ProposalSubmission>> {
    console.log('🚀 Submitting proposal with data:', data);
    
    // Transform frontend data to backend format
    const backendData = {
      title: data.title,
      description: data.description,
      objectives: data.objectives,
      methodology: data.methodology,
      expected_outcomes: data.expectedOutcomes,
      budget: data.budget,
      timeline: data.timeline,
      window_id: data.windowId,
      // Note: File uploads would need to be handled separately with FormData
    };
    
    console.log('🔄 Transformed data for backend:', backendData);
    
    try {
      const response = await apiClient.post<any>('/api/student/proposals', backendData);
      console.log('📥 Submit proposal response:', response);
      
      // The apiClient wraps the response, so we need to check response.success first
      if (response.success && response.data) {
        // Check if the backend response indicates success (status_code 201)
        if (response.data.status_code === 201) {
          // Transform the created proposal data from the response structure
          const transformedProposal = transformProposalData(response.data.data);
          console.log('✨ Transformed created proposal:', transformedProposal);
          
          return {
            success: true,
            data: transformedProposal,
            message: response.data.status || 'Proposal submitted successfully',
            status: response.data.status_code
          };
        }
        
        // If we have data but no explicit success indicator, still try to process it
        if (response.data.data) {
          const transformedProposal = transformProposalData(response.data.data);
          console.log('✨ Transformed created proposal (fallback):', transformedProposal);
          
          return {
            success: true,
            data: transformedProposal,
            message: response.data.status || 'Proposal submitted successfully',
            status: response.data.status_code || 200
          };
        }
      }
      
      return {
        success: false,
        message: response.message || response.data?.status || 'Failed to submit proposal',
        status: response.status || response.data?.status_code || 500
      };
    } catch (error) {
      console.error('❌ Error submitting proposal:', error);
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
    console.log('🔄 Updating proposal with data:', data);
    
    // Transform frontend data to backend format
    const backendData: any = {};
    if (data.title !== undefined) backendData.title = data.title;
    if (data.description !== undefined) backendData.description = data.description;
    if (data.objectives !== undefined) backendData.objectives = data.objectives;
    if (data.methodology !== undefined) backendData.methodology = data.methodology;
    if (data.expectedOutcomes !== undefined) backendData.expected_outcomes = data.expectedOutcomes;
    if (data.budget !== undefined) backendData.budget = data.budget;
    if (data.timeline !== undefined) backendData.timeline = data.timeline;
    
    console.log('🔄 Transformed update data for backend:', backendData);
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

  // GET /api/student/proposals/stats - Get proposal statistics
  async getProposalStats(): Promise<ProposalApiResponse<ProposalStats>> {
    return apiClient.get<ProposalStats>('/api/student/proposals/stats');
  },
};
