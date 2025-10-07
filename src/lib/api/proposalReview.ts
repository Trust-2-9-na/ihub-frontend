import { apiClient } from './apiClient';
import { 
  ProposalReview, 
  ReviewDecision, 
  ProposalReviewFilters, 
  ProposalReviewStats,
  WindowWithProposals,
  ProposalReviewApiResponse 
} from '../../types/proposalReview';

// Helper function to transform backend proposal review data to frontend format
const transformProposalReviewData = (backendProposal: any): ProposalReview => {
  console.log('🔄 Transforming individual proposal review:', backendProposal);
  
  // Map status from API format to frontend format
  const mapStatus = (apiStatus: string) => {
    switch (apiStatus?.toLowerCase()) {
      case 'submitted': return 'pending';
      case 'draft': return 'draft';
      case 'approved': return 'approved';
      case 'rejected': return 'rejected';
      default: return 'pending';
    }
  };
  
  const transformed = {
    id: backendProposal.review_id?.toString() || backendProposal.proposal_id?.toString() || backendProposal.id?.toString() || '',
    proposalId: backendProposal.proposal_id?.toString() || backendProposal.proposalId?.toString() || '',
    studentId: backendProposal.student_id?.toString() || backendProposal.studentId?.toString() || '',
    studentName: backendProposal.submitted_by || backendProposal.student_name || backendProposal.studentName || '',
    studentEmail: backendProposal.student_email || backendProposal.studentEmail || '',
    windowId: backendProposal.window_id?.toString() || backendProposal.windowId?.toString() || '',
    windowTitle: backendProposal.window_title || backendProposal.windowTitle || '',
    title: backendProposal.title || '',
    subfield: backendProposal.subfield || '',
    abstract: backendProposal.abstract || '',
    status: mapStatus(backendProposal.status),
    submittedAt: backendProposal.created_at || backendProposal.submitted_at || backendProposal.submittedAt || '',
    reviewedAt: backendProposal.reviewed_at || backendProposal.reviewedAt,
    reviewedBy: backendProposal.reviewed_by?.toString() || backendProposal.reviewedBy?.toString(),
    reviewerName: backendProposal.reviewer_name || backendProposal.reviewerName,
    feedback: backendProposal.feedback,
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
  
  console.log('✨ Transformed proposal review:', transformed);
  return transformed;
};

// Helper function to transform backend response for proposals grouped by windows
const transformWindowProposalsResponse = (response: any): ProposalReviewApiResponse<WindowWithProposals[]> => {
  console.log('🔄 Transforming window proposals response:', response);
  
  // Check if response.data has proposals array directly (supervisor API format)
  if (response.data && Array.isArray(response.data.proposals)) {
    console.log('📊 Found proposals array in response.data.proposals:', response.data.proposals);
    console.log('📊 Proposals array length:', response.data.proposals.length);
    console.log('📊 First proposal:', response.data.proposals[0]);
    
    // Group proposals by window
    const windowMap = new Map<string, any>();
    
    response.data.proposals.forEach((proposal: any) => {
      const windowTitle = proposal.window_title || 'Unknown Window';
      const windowId = proposal.window_id?.toString() || 'unknown';
      
      if (!windowMap.has(windowTitle)) {
        windowMap.set(windowTitle, {
          windowId: windowId,
          windowTitle: windowTitle,
          startDate: '', // Not provided in this API
          deadline: '', // Not provided in this API
          status: 'active',
          proposals: [],
          stats: {
            total: 0,
            pending: 0,
            approved: 0,
            rejected: 0,
          }
        });
      }
      
      const window = windowMap.get(windowTitle)!;
      const transformedProposal = transformProposalReviewData(proposal);
      window.proposals.push(transformedProposal);
    });
    
    // Convert map to array and update stats
    const transformedWindows = Array.from(windowMap.values()).map(window => ({
      ...window,
      stats: {
        total: window.proposals.length,
        pending: window.proposals.filter(p => p.status === 'pending').length,
        approved: window.proposals.filter(p => p.status === 'approved').length,
        rejected: window.proposals.filter(p => p.status === 'rejected').length,
      }
    }));
    
    console.log('✨ Transformed windows:', transformedWindows);
    
    return {
      success: true,
      data: transformedWindows,
      message: 'Proposals retrieved successfully',
      status: 200
    };
  }
  // Check if response.data has windows (raw backend format)
  else if (response.data && response.data.windows) {
    console.log('📊 Found windows in response.data.windows:', response.data.windows);
    
    const transformedWindows = response.data.windows.map((window: any) => {
      const proposals = (window.proposals || []).map(transformProposalReviewData);
      
      return {
        windowId: window.window_id?.toString() || window.id?.toString() || '',
        windowTitle: window.title || window.window_title || '',
        startDate: window.start_date || window.startDate || '',
        deadline: window.deadline || '',
        status: window.status || 'active',
        proposals: proposals,
        stats: {
          total: proposals.length,
          pending: proposals.filter(p => p.status === 'pending').length,
          approved: proposals.filter(p => p.status === 'approved').length,
          rejected: proposals.filter(p => p.status === 'rejected').length,
        }
      };
    });
    
    return {
      success: true,
      data: transformedWindows,
      message: response.data.status || 'Proposals retrieved successfully',
      status: response.data.status_code || 200
    };
  } else if (response.data && response.data.data && response.data.data.windows) {
    // API client wrapped the response, so backend data is nested
    console.log('📊 Found windows in response.data.data.windows:', response.data.data.windows);
    
    const transformedWindows = response.data.data.windows.map((window: any) => {
      const proposals = (window.proposals || []).map(transformProposalReviewData);
      
      return {
        windowId: window.window_id?.toString() || window.id?.toString() || '',
        windowTitle: window.title || window.window_title || '',
        startDate: window.start_date || window.startDate || '',
        deadline: window.deadline || '',
        status: window.status || 'active',
        proposals: proposals,
        stats: {
          total: proposals.length,
          pending: proposals.filter(p => p.status === 'pending').length,
          approved: proposals.filter(p => p.status === 'approved').length,
          rejected: proposals.filter(p => p.status === 'rejected').length,
        }
      };
    });
    
    return {
      success: true,
      data: transformedWindows,
      message: response.data.data.status || 'Proposals retrieved successfully',
      status: response.data.data.status_code || 200
    };
  } else {
    // Fallback for other formats
    return {
      success: response.success || false,
      data: [],
      message: response.message || response.status || 'Unknown response format',
      status: response.status || response.status_code || 500
    };
  }
};

// Supervisor Proposal Review APIs
export const supervisorProposalReviewApi = {
  // GET /api/supervisor/proposals - Get all proposals grouped by windows
  async getProposalsByWindows(filters?: ProposalReviewFilters): Promise<ProposalReviewApiResponse<WindowWithProposals[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/supervisor/proposals${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformWindowProposalsResponse(response);
  },

  // GET /api/supervisor/proposals/{proposal_id} - Get specific proposal details
  async getProposalById(proposalId: string): Promise<ProposalReviewApiResponse<ProposalReview>> {
    const response = await apiClient.get<any>(`/api/supervisor/proposals/${proposalId}`);
    if (response.success && response.data) {
      return {
        success: response.success,
        data: transformProposalReviewData(response.data),
        message: response.message,
        status: response.status
      };
    }
    return response;
  },

  // POST /api/supervisor/proposals/{proposal_id}/review - Review a proposal (approve/reject)
  async reviewProposal(proposalId: string, decision: ReviewDecision): Promise<ProposalReviewApiResponse<ProposalReview>> {
    console.log('🚀 Reviewing proposal with decision:', decision);
    
    try {
      const response = await apiClient.post<any>(`/api/supervisor/proposals/${proposalId}/review`, decision);
      console.log('📥 Review proposal response:', response);
      
      if (response.success && response.data) {
        const transformedProposal = transformProposalReviewData(response.data);
        console.log('✨ Transformed reviewed proposal:', transformedProposal);
        
        return {
          success: true,
          data: transformedProposal,
          message: response.data.status || 'Proposal reviewed successfully',
          status: response.data.status_code || 200
        };
      }
      
      return {
        success: false,
        message: response.message || response.data?.status || 'Failed to review proposal',
        status: response.status || response.data?.status_code || 500
      };
    } catch (error) {
      console.error('❌ Error reviewing proposal:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to review proposal',
        status: 500
      };
    }
  },

  // GET /api/supervisor/proposals/stats - Get proposal review statistics
  async getProposalStats(): Promise<ProposalReviewApiResponse<ProposalReviewStats>> {
    return apiClient.get<ProposalReviewStats>('/api/supervisor/proposals/stats');
  },

  // GET /api/supervisor/proposals/window/{window_id} - Get proposals for specific window
  async getProposalsByWindow(windowId: string, filters?: ProposalReviewFilters): Promise<ProposalReviewApiResponse<ProposalReview[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/supervisor/proposals/window/${windowId}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    
    if (response.success && response.data) {
      const proposals = Array.isArray(response.data) 
        ? response.data.map(transformProposalReviewData)
        : (response.data.proposals || []).map(transformProposalReviewData);
      
      return {
        success: true,
        data: proposals,
        message: response.message || 'Proposals retrieved successfully',
        status: response.status
      };
    }
    
    return response;
  },
};
