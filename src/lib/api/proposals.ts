 import { apiClient, ApiResponse } from './apiClient';
import { 
  ProposalSubmission, 
  CreateProposalSubmissionRequest, 
  UpdateProposalSubmissionRequest, 
  ProposalFilters, 
  ProposalStats,
  ProposalApiResponse,
  ProposalSubmissionResponse,
  ProposalReviewRequest,
  ProposalReviewResponse
} from '../../types/proposal';

// Helper function to transform backend proposal data to frontend format
const transformProposalData = (backendProposal: any): ProposalSubmission => {
  console.log('🔄 Transforming backend proposal:', backendProposal);
  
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
    submitted_by: backendProposal.submitted_by || '',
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
    });
    console.log('✨ Transformed proposals:', transformedProposals);
    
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

// Common helper function for getProposalById
const handleGetProposalById = async (endpoint: string, proposalId: string): Promise<ProposalApiResponse<ProposalSubmission>> => {
  try {
    console.log(`🔍 Fetching proposal with ID: ${proposalId} from ${endpoint}`);
    
    const response = await apiClient.get<any>(`${endpoint}/${proposalId}`);
    console.log('📥 Proposal API response:', response);
    
    if (response.success && response.data) {
      // Handle case where backend returns an array with one proposal
      let proposalData = response.data;
      
      if (Array.isArray(proposalData)) {
        if (proposalData.length === 0) {
          return {
            success: false,
            message: 'Proposal not found',
            status: 404
          };
        }
        // Take the first proposal from the array
        proposalData = proposalData[0];
        console.log('📊 Extracted proposal from array:', proposalData);
      }
      
      return {
        success: response.success,
        data: transformProposalData(proposalData),
        message: response.message,
        status: response.status
      };
    }
    
    return response;
  } catch (error) {
    console.error(`❌ Error fetching proposal ${proposalId}:`, error);
    
    return {
      success: false,
      message: error instanceof Error ? error.message : `Failed to fetch proposal ${proposalId}`,
      status: 500
    };
  }
};

// Common helper function for error handling
const createErrorResponse = (error: unknown, defaultMessage: string, status: number = 500): ProposalApiResponse<any> => {
  console.error('❌ API Error:', error);
  
  return {
    success: false,
    message: error instanceof Error ? error.message : defaultMessage,
    status
  };
};












//********************************************************************************
// Student Proposal APIs Functions
// *******************************************************************************/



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
      return createErrorResponse(error, 'Failed to fetch proposals');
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
      return createErrorResponse(error, 'Failed to submit proposal');
    }
  },



  
  // GET /api/student/proposals/{proposal_id} - Get specific proposal
  async getProposalById(proposalId: string): Promise<ProposalApiResponse<ProposalSubmission>> {
    return handleGetProposalById('/api/student/proposals', proposalId);
  },





  // PUT /api/student/proposals/{proposal_id} - Update proposal (if still in draft)
  async updateProposal(proposalId: string, data: UpdateProposalSubmissionRequest): Promise<ProposalApiResponse<ProposalSubmission>> {
    try {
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
    } catch (error) {
      return createErrorResponse(error, `Failed to update proposal ${proposalId}`);
    }
  },


  // DELETE /api/student/proposals/{proposal_id} - Delete proposal (if still in draft)
  async deleteProposal(proposalId: string): Promise<ProposalApiResponse<void>> {
    try {
      return await apiClient.delete<void>(`/api/student/proposals/${proposalId}`);
    } catch (error) {
      return createErrorResponse(error, `Failed to delete proposal ${proposalId}`);
    }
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











//********************************************************************************
// OpsAdmin Proposal APIs Functions
// *******************************************************************************/

// Admin/OpsAdmin Proposal APIs
export const adminProposalApi = {



  // GET /api/admin/proposals - Get all proposals for admin/opsadmin
  async getProposals(page: number = 1, pageSize: number = 10, filters?: ProposalFilters): Promise<ProposalApiResponse<ProposalSubmission[]>> {
    try {
      const queryParams = new URLSearchParams();
      
      // Add pagination parameters
      queryParams.append('page', page.toString());
      queryParams.append('page_size', pageSize.toString());
      
      // Add filter parameters
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            queryParams.append(key, value.toString());
          }
        });
      }
      
      const endpoint = `/api/admin/proposals?${queryParams.toString()}`;
      console.log('🔍 Fetching admin proposals from:', endpoint);
      
      const response = await apiClient.get<any>(endpoint);
      console.log('📥 Admin proposals API response:', response);
      
      return transformProposalResponse(response);
    } catch (error) {
      return createErrorResponse(error, 'Failed to fetch proposals');
    }
  },




  // GET /api/admin/proposals/{proposal_id} - Get specific proposal for admin
  async getProposalById(proposalId: string): Promise<ProposalApiResponse<ProposalSubmission>> {
    return handleGetProposalById('/api/admin/proposals', proposalId);
  },




  // PUT /api/admin/proposals/{proposal_id}/review - Review proposal (approve/reject)
  async reviewProposal(proposalId: string, reviewData: { status: 'approved' | 'rejected'; feedback?: string }): Promise<ProposalApiResponse<ProposalSubmission>> {
    try {
      console.log(`🔍 Reviewing proposal ${proposalId} with status: ${reviewData.status}`);
      
      const response = await apiClient.put<any>(`/api/admin/proposals/${proposalId}/review`, reviewData);
      console.log('📥 Review proposal API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: transformProposalData(response.data),
          message: response.message || 'Proposal reviewed successfully',
          status: response.status
        };
      }
      
      return response;
    } catch (error) {
      return createErrorResponse(error, `Failed to review proposal ${proposalId}`);
    }
  },

  // POST /api/admin/reviews - Approve proposal
  async approveProposal(proposalId: string, reviewData: ProposalReviewRequest): Promise<ProposalApiResponse<ProposalReviewResponse>> {
    try {
      console.log(`✅ Approving proposal ${proposalId} with data:`, reviewData);
      
      const response = await apiClient.post<ProposalReviewResponse>(`/api/admin/reviews?related_proposal_id=${proposalId}`, reviewData);
      console.log('📥 Approve proposal API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || 'Proposal approved successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to approve proposal',
        status: response.status || 500
      };
    } catch (error) {
      return createErrorResponse(error, `Failed to approve proposal ${proposalId}`);
    }
  },

  // POST /api/admin/reviews - Decline proposal
  async declineProposal(proposalId: string, reviewData: ProposalReviewRequest): Promise<ProposalApiResponse<ProposalReviewResponse>> {
    try {
      console.log(`❌ Declining proposal ${proposalId} with data:`, reviewData);
      
      const response = await apiClient.post<ProposalReviewResponse>(`/api/admin/reviews?related_proposal_id=${proposalId}`, reviewData);
      console.log('📥 Decline proposal API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.data.message || 'Proposal declined successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to decline proposal',
        status: response.status || 500
      };
    } catch (error) {
      return createErrorResponse(error, `Failed to decline proposal ${proposalId}`);
    }
  },





  // GET /api/admin/proposals/stats - Get proposal statistics for admin
  async getProposalStats(): Promise<ProposalApiResponse<ProposalStats>> {
    try {
      console.log('🔍 Fetching admin proposal statistics');
      
      const response = await apiClient.get<any>('/api/admin/proposals/stats');
      console.log('📥 Admin proposal stats API response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.message || 'Proposal statistics retrieved successfully',
          status: response.status
        };
      }
      
      return response;
    } catch (error) {
      return createErrorResponse(error, 'Failed to fetch proposal statistics');
    }
  },
};
















