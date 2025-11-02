import { apiClient, ApiResponse } from './apiClient';
import { tokenStorage } from '../utils/tokenStorage';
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
import { 
  ProposalReview, 
  ReviewDecision, 
  ProposalReviewFilters, 
  ProposalReviewStats,
  WindowWithProposals,
  ProposalReviewApiResponse 
} from '../../types/proposalReview';














// =====================================================
//                    HELPER FUNCTIONS
// =====================================================

// Helper function to transform backend proposal data to frontend format
const transformProposalData = (backendProposal: any): ProposalSubmission => {
  console.log('🔄 Transforming proposal data:', backendProposal);
  console.log('📊 Backend proposal keys:', Object.keys(backendProposal || {}));
  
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
    windowTitle: backendProposal.window?.title || backendProposal.window_title || backendProposal.window?.title || '',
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
  
  console.log('✅ Transformed proposal:', transformed);
  return transformed;
};






// Helper function to transform backend proposal review data to frontend format
const transformProposalReviewData = (backendProposal: any): ProposalReview => {
  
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
    status: mapStatus(backendProposal.status) as 'approved' | 'rejected' | 'pending',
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






// Helper function to transform backend response
const transformProposalResponse = (response: any): ProposalApiResponse<ProposalSubmission[]> => {
  console.log('🔄 Transforming backend response:', response);
  console.log('🔄 Response.data:', response.data);
  console.log('🔄 Response.data.data:', response.data?.data);
  console.log('🔄 Response.data.data.data:', response.data?.data?.data);
  console.log('🔄 Is response.data.data.data array?', Array.isArray(response.data?.data?.data));
  
  // Check if response.data.data.data is an array (API client wrapped the backend response)
  if (response.data && response.data.data && response.data.data.data && Array.isArray(response.data.data.data)) {
    console.log('✅ Processing as API client wrapped nested data array');
    // API client wrapped: { success: true, data: { data: { data: [...] } } }
    
    const transformedProposals = response.data.data.data.map((proposal: any, index: number) => {
      console.log(`🔄 Transforming proposal ${index}:`, proposal);
      return transformProposalData(proposal);
    });
    
    const result = {
      success: true,
      data: transformedProposals,
      message: response.data.data.status || 'Proposals retrieved successfully',
      status: response.data.data.status_code || 200
    };
    
    console.log('🎯 Final transformed result:', result);
    return result;
  }
  // Check if response.data is directly an array (your API format)
  else if (Array.isArray(response.data)) {
    console.log('✅ Processing as direct array');
    const transformedProposals = response.data.map((proposal: any, index: number) => {
      return transformProposalData(proposal);
    });
    
    const result = {
      success: true,
      data: transformedProposals,
      message: 'Proposals retrieved successfully',
      status: 200
    };
    
    return result;
  }
  // Check if response.data has data array (nested structure like your API response)
  else if (response.data && response.data.data && Array.isArray(response.data.data)) {
    console.log('✅ Processing as nested data array');
    // Backend returns { data: { data: [...] } } - your specific API format
    
    const transformedProposals = response.data.data.map((proposal: any, index: number) => {
      console.log(`🔄 Transforming proposal ${index}:`, proposal);
      return transformProposalData(proposal);
    });
    
    const result = {
      success: true,
      data: transformedProposals,
      message: response.data.status || 'Proposals retrieved successfully',
      status: response.data.status_code || 200
    };
    
    console.log('🎯 Final transformed result:', result);
    return result;
  }
  // Check if response.data has proposals (raw backend format)
  else if (response.data && response.data.proposals) {
    console.log('✅ Processing as proposals array');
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
    
    return result;
  } else if (response.data && response.data.data && response.data.data.proposals) {
    console.log('✅ Processing as nested proposals array');
    // API client wrapped the response, so backend data is nested
    
    const transformedProposals = response.data.data.proposals.map((proposal: any, index: number) => {
      return transformProposalData(proposal);
    });
    
    const result = {
      success: true,
      data: transformedProposals,
      message: response.data.data.status || 'Proposals retrieved successfully',
      status: response.data.data.status_code || 200
    };
    
    return result;
  } else {
    console.log('❌ No matching format found, using fallback');
    console.log('❌ Available keys:', Object.keys(response));
    console.log('❌ Response structure:', JSON.stringify(response, null, 2));
    // Fallback for other formats
    return {
      success: response.success || false,
      data: response.data ? [transformProposalData(response.data)] : [],
      message: response.message || response.status || 'Unknown response format',
      status: response.status || response.status_code || 500
    };
  }
};






// Helper function to transform backend response for proposals grouped by windows
const transformWindowProposalsResponse = (response: any): ProposalReviewApiResponse<WindowWithProposals[]> => {
  
  
  // Check if response.data has proposals array directly (supervisor API format)
  if (response.data && Array.isArray(response.data.proposals)) {
    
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
        pending: window.proposals.filter((p: any) => p.status === 'pending').length,
        approved: window.proposals.filter((p: any) => p.status === 'approved').length,
        rejected: window.proposals.filter((p: any) => p.status === 'rejected').length,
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
          pending: proposals.filter((p: any) => p.status === 'pending').length,
          approved: proposals.filter((p: any) => p.status === 'approved').length,
          rejected: proposals.filter((p: any) => p.status === 'rejected').length,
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
          pending: proposals.filter((p: any) => p.status === 'pending').length,
          approved: proposals.filter((p: any) => p.status === 'approved').length,
          rejected: proposals.filter((p: any) => p.status === 'rejected').length,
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







// Common helper function for getProposalById
const handleGetProposalById = async (endpoint: string, proposalId: string): Promise<ProposalApiResponse<ProposalSubmission>> => {
  console.log('🚀 handleGetProposalById called with:', { endpoint, proposalId });
  try {
    console.log(`🔍 Fetching proposal with ID: ${proposalId} from ${endpoint}`);
    
    // First try the specific endpoint
    console.log('🌐 Making API call to:', `${endpoint}/${proposalId}`);
    let response;
    try {
      response = await apiClient.get<any>(`${endpoint}/${proposalId}`);
      console.log('📥 Proposal API response (specific endpoint):', response);
      console.log('📊 Raw response.data:', response.data);
      console.log('📊 Response.data type:', typeof response.data);
      console.log('📊 Response.data keys:', response.data ? Object.keys(response.data) : 'no data');
    } catch (apiError) {
      console.error('❌ API call failed:', apiError);
      console.error('❌ API error details:', apiError);
      throw apiError;
    }
    
    // Process the response - check if we got the specific proposal or all proposals
    console.log('✅ Specific endpoint succeeded, processing response...');
    console.log('📊 Response.data structure:', JSON.stringify(response.data, null, 2));
    
    // Handle the original response structure
    let proposalData = response.data;
    console.log('🔍 Initial proposalData:', proposalData);
    console.log('🔍 Is proposalData an array?', Array.isArray(proposalData));
    
    // Handle nested data structure: response.data.data (array)
    if (response.data && response.data.data && Array.isArray(response.data.data)) {
      console.log('📊 Processing nested data.data array structure');
      proposalData = response.data.data;
      console.log('🔍 After extracting data.data:', proposalData);
    }
    // Handle direct array in response.data
    else if (Array.isArray(response.data)) {
      console.log('📊 Processing direct array structure');
      proposalData = response.data;
      console.log('🔍 After direct array processing:', proposalData);
    }
    
    // Extract single proposal from array
    if (Array.isArray(proposalData)) {
      console.log('📊 Found array with', proposalData.length, 'proposals');
      
      // Find the specific proposal by ID
      const foundProposal = proposalData.find((proposal: any) => 
        proposal.proposal_id?.toString() === proposalId || 
        proposal.id?.toString() === proposalId
      );
      
      if (foundProposal) {
        console.log('✅ Found specific proposal by ID:', foundProposal);
        proposalData = foundProposal;
      } else {
        console.log('❌ Specific proposal not found, taking first proposal');
        if (proposalData.length === 0) {
          return {
            success: false,
            message: 'Proposal not found',
            status: 404
          };
        }
        // Take the first proposal from the array as fallback
        proposalData = proposalData[0];
        console.log('📊 Using first proposal from array:', proposalData);
      }
    }
    
    console.log('🎯 Final proposal data to transform:', proposalData);
    
    return {
      success: response.success,
      data: transformProposalData(proposalData),
      message: response.message,
      status: response.status
    };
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
















/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              ***************** 
***************                           STUDENT PROPOSAL API                              *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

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
      console.log('📥 Raw API client response:', response);
      console.log('📥 Response success:', response.success);
      console.log('📥 Response data:', response.data);
      
      const transformed = transformProposalResponse(response);
      console.log('🔄 Transformed response:', transformed);
      
      return transformed;
    } catch (error) {
      console.error('❌ Error in getProposals:', error);
      return createErrorResponse(error, 'Failed to fetch proposals');
    }
  },






  // POST /api/student/proposals - Submit new proposal
  async submitProposal(data: CreateProposalSubmissionRequest, documentFile?: File | null): Promise<ProposalApiResponse<ProposalSubmissionResponse>> {
    try {
      console.log('🚀 Submitting proposal with data:', data);
      
      // If document file is provided, use multipart/form-data
      if (documentFile) {
        const formData = new FormData();
        
        // Append all proposal fields to FormData
        if (data.title && data.title.trim()) {
          formData.append('title', data.title);
        }
        if (data.abstract && data.abstract.trim()) {
          formData.append('abstract', data.abstract);
        }
        if (data.category && data.category.trim()) {
          formData.append('category', data.category);
        }
        if (data.subfield && data.subfield.trim()) {
          formData.append('subfield', data.subfield);
        }
        if (data.window_id) {
          formData.append('window_id', data.window_id.toString());
        }
        if (data.team_id) {
          formData.append('team_id', data.team_id.toString());
        }
        // Only append document_url if provided and file is not present
        if (data.document_url && data.document_url.trim() && !documentFile) {
          formData.append('document_url', data.document_url);
        }
        
        // Append the document file
        formData.append('document', documentFile);
        
        // Get token and session ID for headers
        const tokenData = tokenStorage.getTokenData();
        const token = tokenData?.token;
        const sessionId = tokenStorage.getSessionId?.();
        
        // Use relative URL - Next.js will proxy it to the backend via rewrites
        const fullUrl = '/api/student/proposals';
        
        const headers: Record<string, string> = {};
        
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        if (sessionId) {
          headers['X-Session-ID'] = sessionId;
        }
        
        console.log('📤 Submitting proposal with FormData:', {
          url: fullUrl,
          hasFile: !!documentFile,
          fileName: documentFile?.name,
          fileSize: documentFile?.size,
          formDataKeys: Array.from(formData.keys()),
        });
        
        // Don't set Content-Type - browser will set it with boundary for multipart/form-data
        // Use relative URL so Next.js proxy handles the request
        let fetchResponse;
        try {
          fetchResponse = await fetch(fullUrl, {
            method: 'POST',
            headers,
            body: formData,
            credentials: 'include',
          });
        } catch (fetchError) {
          console.error('❌ Fetch error:', fetchError);
          return {
            success: false,
            message: fetchError instanceof Error ? fetchError.message : 'Network error: Failed to connect to server',
            status: 0
          };
        }
        
        let responseData;
        try {
          const text = await fetchResponse.text();
          if (text) {
            // Check if response is HTML (error page) or JSON
            const contentType = fetchResponse.headers.get('content-type') || '';
            if (contentType.includes('application/json')) {
              try {
                responseData = JSON.parse(text);
              } catch (parseError) {
                console.error('❌ JSON parse error:', parseError, 'Response text:', text.substring(0, 200));
                responseData = {
                  message: `Server error: ${fetchResponse.status} ${fetchResponse.statusText}`,
                  error: 'Invalid JSON response from server',
                  status_code: fetchResponse.status,
                  raw_response: text.substring(0, 200)
                };
              }
            } else {
              // Server returned HTML error page or plain text instead of JSON
              console.error('❌ Server returned non-JSON response:', contentType, 'Status:', fetchResponse.status);
              console.error('Response text:', text.substring(0, 500));
              
              // Try to extract error message from text
              let errorMessage = `Server error: ${fetchResponse.status} ${fetchResponse.statusText}`;
              
              // Check for common error patterns
              if (text.includes('invalid payload') || text.includes('Invalid payload')) {
                const match = text.match(/invalid[^.\n]*/i);
                errorMessage = match ? match[0] : 'Invalid payload. Please check your input.';
              } else if (text.includes('Internal Server Error') || text.includes('Internal S')) {
                errorMessage = 'Internal server error occurred. Please try again later.';
              } else if (text.includes('Bad Request')) {
                errorMessage = 'Bad request. Please check your input.';
              } else {
                // Try to extract from HTML tags if it's HTML
                const errorMatch = text.match(/<title>(.*?)<\/title>|<h1>(.*?)<\/h1>|invalid[^.\n]*/i);
                if (errorMatch) {
                  errorMessage = errorMatch[1] || errorMatch[2] || errorMatch[0] || errorMessage;
                } else if (text.length < 500) {
                  // If it's short text, use it as the error message
                  errorMessage = text.trim();
                }
              }
              
              responseData = {
                status: errorMessage,
                message: errorMessage,
                error: text.substring(0, 500),
                status_code: fetchResponse.status
              };
            }
          } else {
            responseData = {
              message: `Server error: ${fetchResponse.status} ${fetchResponse.statusText}`,
              error: 'Empty response from server',
              status_code: fetchResponse.status
            };
          }
        } catch (error) {
          console.error('❌ Error processing response:', error);
          responseData = {
            message: `Server error: ${fetchResponse.status} ${fetchResponse.statusText}`,
            error: 'Failed to process server response',
            status_code: fetchResponse.status
          };
        }
        
        console.log('📥 Submit proposal API response:', responseData);
        
        // Check for success response
        if (fetchResponse.ok && (responseData.status_code === 200 || responseData.status === 'success' || responseData.status === 'Proposal submitted and tracking created successfully')) {
          return {
            success: true,
            data: responseData.data || responseData,
            message: responseData.status || responseData.message || 'Proposal submitted successfully',
            status: responseData.status_code || 200
          };
        }
        
        // Return error response with proper message
        const errorMessage = responseData.status || responseData.message || responseData.error || 'Failed to submit proposal';
        return {
          success: false,
          message: errorMessage,
          status: responseData.status_code || fetchResponse.status
        };
      } else {
        // No file, use JSON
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
      }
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















/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                         SYSTEM ADMIN PROPOSAL API                           *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// System Admin Proposal Management APIs
export const systemAdminProposalApi = {

  // GET /api/admin/proposals - Get all proposals (system admin)
  async getAllProposals(): Promise<ProposalApiResponse<ProposalSubmission[]>> {
    
    try {
      const response = await apiClient.get<any>('/api/admin/proposals');
      
      
      if (response.success && response.data) {
        // Transform the response data to match our frontend format
        const proposals = Array.isArray(response.data) 
          ? response.data 
          : response.data.proposals || [];
        
        return {
          success: true,
          data: proposals,
          message: response.message || 'Proposals fetched successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to fetch proposals',
        status: response.status || 500
      };
    } catch (error) {
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch proposals',
        status: 500
      };
    }
  },






  // GET /api/admin/proposals - Get all proposals for system admin with pagination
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
      console.log('🔍 Fetching system admin proposals from:', endpoint);
      
      const response = await apiClient.get<any>(endpoint);
      console.log('📥 System admin proposals API response:', response);
      
      return transformProposalResponse(response);
    } catch (error) {
      return createErrorResponse(error, 'Failed to fetch proposals');
    }
  },






  // GET /api/admin/proposals/{proposal_id} - Get specific proposal for system admin
  async getProposalById(proposalId: string): Promise<ProposalApiResponse<ProposalSubmission>> {
    return handleGetProposalById('/api/admin/proposals', proposalId);
  },





  // PUT /api/admin/proposals/{id}/status - Update proposal status
  async updateProposalStatus(proposalId: string, status: 'approved' | 'rejected' | 'pending'): Promise<ProposalApiResponse<ProposalSubmission>> {
    
    
    try {
      const response = await apiClient.put<any>(`/api/admin/proposals/${proposalId}/status`, {
        status
      });
      
      
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.message || 'Proposal status updated successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update proposal status',
        status: response.status || 500
      };
    } catch (error) {
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update proposal status',
        status: 500
      };
    }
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







  // DELETE /api/admin/proposals - Soft delete proposal (system admin) - SEND TO TRASH
  async deleteProposal(proposalId: string): Promise<ProposalApiResponse<void>> {
    
    
    try {
      const response = await apiClient.delete<any>('/api/admin/proposals', {
        body: {
          proposal_ids: [parseInt(proposalId)],
          action: 'soft_delete'
        }
      });
      
      
      if (response.success) {
        return {
          success: true,
          message: 'Proposal moved to trash successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to move proposal to trash',
        status: response.status || 500
      };
    } catch (error) {
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to move proposal to trash',
        status: 500
      };
    }
  },







  // DELETE /api/admin/proposals/batch - Soft delete multiple proposals (system admin) - SEND TO TRASH
  async deleteProposals(proposalIds: string[]): Promise<ProposalApiResponse<{ deleted_ids: string[] }>> {
    
    
    try {
      const response = await apiClient.delete<any>('/api/admin/proposals/batch', {
        body: {
          proposal_ids: proposalIds.map(id => parseInt(id)),
          action: 'soft_delete'
        }
      });
      
      
      
      if (response.success) {
        return {
          success: true,
          data: { deleted_ids: proposalIds },
          message: 'Proposals moved to trash successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to move proposals to trash',
        status: response.status || 500
      };
    } catch (error) {
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to move proposals to trash',
        status: 500
      };
    }
  },







  // GET /api/admin/proposals/stats - Get proposal statistics for system admin
  async getProposalStats(): Promise<ProposalApiResponse<ProposalStats>> {
    try {
      console.log('🔍 Fetching system admin proposal statistics');
      
      const response = await apiClient.get<any>('/api/admin/proposals/stats');
      console.log('📥 System admin proposal stats API response:', response);
      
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

















/************************************************************************************************************* 
************************************************************************************************************** 
***************                                                                              *****************
***************                       OPERATIONS ADMIN PROPOSAL API                         *****************
***************                                                                              *****************
**************************************************************************************************************
*************************************************************************************************************/

// Operations Admin Proposal Management APIs
export const operationsAdminProposalApi = {

  // GET /api/admin/proposals - Get all proposals (operations admin)
  async getAllProposals(): Promise<ProposalApiResponse<ProposalSubmission[]>> {
    
    try {
      const response = await apiClient.get<any>('/api/admin/proposals');
      
      
      if (response.success && response.data) {
        // Transform the response data to match our frontend format
        const proposals = Array.isArray(response.data) 
          ? response.data 
          : response.data.proposals || [];
        
        return {
          success: true,
          data: proposals,
          message: response.message || 'Proposals fetched successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to fetch proposals',
        status: response.status || 500
      };
    } catch (error) {
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch proposals',
        status: 500
      };
    }
  },







  // GET /api/admin/proposals - Get all proposals for operations admin with pagination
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
      console.log('🔍 Fetching operations admin proposals from:', endpoint);
      
      const response = await apiClient.get<any>(endpoint);
      
      return transformProposalResponse(response);
    } catch (error) {
      return createErrorResponse(error, 'Failed to fetch proposals');
    }
  },







  // GET /api/admin/proposals/{proposal_id} - Get specific proposal for operations admin
  async getProposalById(proposalId: string): Promise<ProposalApiResponse<ProposalSubmission>> {
    return handleGetProposalById('/api/admin/proposals', proposalId);
  },







  // PUT /api/admin/proposals/{id}/status - Update proposal status
  async updateProposalStatus(proposalId: string, status: 'approved' | 'rejected' | 'pending'): Promise<ProposalApiResponse<ProposalSubmission>> {
    
    
    try {
      const response = await apiClient.put<any>(`/api/admin/proposals/${proposalId}/status`, {
        status
      });
      
      
      
      if (response.success && response.data) {
        return {
          success: true,
          data: response.data,
          message: response.message || 'Proposal status updated successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update proposal status',
        status: response.status || 500
      };
    } catch (error) {
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update proposal status',
        status: 500
      };
    }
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






  // DELETE /api/admin/proposals - Soft delete proposal (operations admin) - SEND TO TRASH
  async deleteProposal(proposalId: string): Promise<ProposalApiResponse<void>> {
    
    
    try {
      const response = await apiClient.delete<any>('/api/admin/proposals', {
        body: {
          proposal_ids: [parseInt(proposalId)],
          action: 'soft_delete'
        }
      });
      
      
      if (response.success) {
        return {
          success: true,
          message: 'Proposal moved to trash successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to move proposal to trash',
        status: response.status || 500
      };
    } catch (error) {
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to move proposal to trash',
        status: 500
      };
    }
  },






  // DELETE /api/admin/proposals/batch - Soft delete multiple proposals (operations admin) - SEND TO TRASH
  async deleteProposals(proposalIds: string[]): Promise<ProposalApiResponse<{ deleted_ids: string[] }>> {
    
    
    try {
      const response = await apiClient.delete<any>('/api/admin/proposals/batch', {
        body: {
          proposal_ids: proposalIds.map(id => parseInt(id)),
          action: 'soft_delete'
        }
      });
      
      
      
      if (response.success) {
        return {
          success: true,
          data: { deleted_ids: proposalIds },
          message: 'Proposals moved to trash successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to move proposals to trash',
        status: response.status || 500
      };
    } catch (error) {
      
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to move proposals to trash',
        status: 500
      };
    }
  },






  // GET /api/admin/proposals/stats - Get proposal statistics for operations admin
  async getProposalStats(): Promise<ProposalApiResponse<ProposalStats>> {
    try {
      console.log('🔍 Fetching operations admin proposal statistics');
      
      const response = await apiClient.get<any>('/api/admin/proposals/stats');
      console.log('📥 Operations admin proposal stats API response:', response);
      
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














/*************************************************************************************************************
**************************************************************************************************************
***************                                                                              *****************
***************                         SUPERVISOR PROPOSAL REVIEW API                      *****************
***************                                                                              *****************
************************************************************************************************************** 
*************************************************************************************************************/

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
    
    try {
      const response = await apiClient.post<any>(`/api/supervisor/proposals/${proposalId}/review`, decision);
      
      
      if (response.success && response.data) {
        const transformedProposal = transformProposalReviewData(response.data);
       
        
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











// =====================================================
//                    LEGACY EXPORTS
// =====================================================

// For backward compatibility, export the old adminProposalApi as an alias
export const adminProposalApi = systemAdminProposalApi;