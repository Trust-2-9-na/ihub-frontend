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
  async submitProposal(data: CreateProposalSubmissionRequest, file?: File): Promise<ProposalApiResponse<ProposalSubmissionResponse>> {
    try {
      console.log('🚀 Submitting proposal with data:', data);
      console.log('📄 File to upload:', file?.name, file?.size);
      
      // Get token for authentication
      const tokenData = tokenStorage.getTokenData();
      const token = tokenData?.token;
      
      if (!token) {
        return {
          success: false,
          message: 'Authentication required',
          status: 401
        };
      }

      // Use FormData if file is provided (multipart/form-data)
      if (file) {
        // Validate required fields
        if (!data.title || data.title.trim() === '') {
          return {
            success: false,
            message: 'Title is required',
            status: 400
          };
        }
        
        if (!data.abstract || data.abstract.trim() === '') {
          return {
            success: false,
            message: 'Abstract is required',
            status: 400
          };
        }
        
        if (!data.category || data.category.trim() === '') {
          return {
            success: false,
            message: 'Category is required',
            status: 400
          };
        }
        
        if (!data.window_id) {
          return {
            success: false,
            message: 'Window ID is required',
            status: 400
          };
        }
        
        const formData = new FormData();
        
        // Add the file with field name "document" (matching backend expectation)
        formData.append('document', file);
        console.log('📄 File added to FormData:', file.name, file.type, file.size, 'bytes');
        
        // Add JSON data as a string in the "data" field
        // Build the payload object matching backend struct exactly:
        // { Title (string), Abstract (string), Document (*string as "document_url"), Category (string),
        //   Subfield (*string), TeamID (*uint64 as "team_id"), WindowID (uint64 as "window_id"), Submit (bool) }
        
        // Validate and convert window_id to number
        const windowIdNum = typeof data.window_id === 'number' ? data.window_id : Number(data.window_id);
        if (isNaN(windowIdNum) || windowIdNum <= 0) {
          return {
            success: false,
            message: 'Invalid window ID: must be a positive number',
            status: 400
          };
        }
        
        const proposalPayload: any = {
          title: String(data.title || '').trim(),
          abstract: String(data.abstract || '').trim(),
          category: String(data.category || '').trim(),
          window_id: windowIdNum,
          submit: data.submit !== undefined ? Boolean(data.submit) : false  // Default to false per backend spec
        };
        
        console.log('📋 Proposal payload before optional fields:', JSON.stringify(proposalPayload, null, 2));
        
        // document_url is NOT included when uploading file via multipart
        // Backend will set it from the uploaded file in the 'document' field
        
        // Add optional fields only if they have valid values
        // Backend expects *string for subfield (pointer, can be null/omitted)
        // Only include subfield if it's a non-empty string
        if (data.subfield && typeof data.subfield === 'string' && data.subfield.trim() !== '') {
          proposalPayload.subfield = data.subfield.trim();
        }
        // If subfield is empty string or undefined, omit it from payload (backend will treat as nil)
        
        // Backend expects *uint64 for team_id (pointer, can be null/omitted)
        // Only include team_id if it's a valid positive number
        if (data.team_id !== undefined && data.team_id !== null && data.team_id !== '') {
          const teamIdNum = typeof data.team_id === 'number' ? data.team_id : Number(data.team_id);
          if (!isNaN(teamIdNum) && teamIdNum > 0) {
            proposalPayload.team_id = teamIdNum;
          }
        }
        // If team_id is not provided, omit it from payload (backend will treat as nil)
        
        // Verify JSON is valid before sending
        let jsonData: string;
        try {
          jsonData = JSON.stringify(proposalPayload);
          console.log('📦 JSON payload string:', jsonData);
          
          // Re-parse to verify it's valid JSON and check structure
          const parsedPayload = JSON.parse(jsonData);
          console.log('✅ JSON is valid');
          console.log('📦 JSON payload object:', parsedPayload);
          console.log('📦 Window ID type:', typeof parsedPayload.window_id, parsedPayload.window_id);
          console.log('📦 Submit type:', typeof parsedPayload.submit, parsedPayload.submit);
          
          // Verify required fields exist and have correct types
          if (!parsedPayload.title || typeof parsedPayload.title !== 'string') {
            throw new Error('title must be a non-empty string');
          }
          if (!parsedPayload.abstract || typeof parsedPayload.abstract !== 'string') {
            throw new Error('abstract must be a non-empty string');
          }
          if (!parsedPayload.category || typeof parsedPayload.category !== 'string') {
            throw new Error('category must be a non-empty string');
          }
          if (typeof parsedPayload.window_id !== 'number' || parsedPayload.window_id <= 0) {
            throw new Error(`window_id must be a positive number, got: ${parsedPayload.window_id} (${typeof parsedPayload.window_id})`);
          }
          if (typeof parsedPayload.submit !== 'boolean') {
            throw new Error(`submit must be a boolean, got: ${parsedPayload.submit} (${typeof parsedPayload.submit})`);
          }
        } catch (jsonError) {
          console.error('❌ Invalid JSON payload:', jsonError);
          return {
            success: false,
            message: `Invalid payload: ${jsonError instanceof Error ? jsonError.message : String(jsonError)}`,
            status: 400
          };
        }
        
        formData.append('data', jsonData);
        
        // Log form data entries for debugging
        console.log('📋 FormData entries:');
        for (const [key, value] of formData.entries()) {
          if (value instanceof File) {
            console.log(`  ${key}: [File] ${value.name}, ${value.size} bytes, ${value.type}`);
          } else {
            console.log(`  ${key}: ${value}`);
          }
        }
        
        // Construct the full URL
        const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
        const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;
        const fullUrl = `${normalizedBackend}/api/student/proposals`;
        
        console.log('📤 Uploading proposal with multipart/form-data to:', fullUrl);
        console.log('📤 Request method: POST');
        console.log('📤 Content-Type: (will be set by browser with boundary - DO NOT set manually)');
        console.log('📤 Authorization header: Bearer token present:', !!token);
        console.log('📤 FormData has document field:', formData.has('document'));
        console.log('📤 FormData has data field:', formData.has('data'));
        
        // Verify FormData contents one more time before sending
        console.log('📤 Final FormData verification:');
        for (const [key, value] of formData.entries()) {
          if (value instanceof File) {
            console.log(`  ✅ ${key}: [File] ${value.name}, ${value.size} bytes, ${value.type}`);
          } else {
            // For the data field, try to parse and verify
            if (key === 'data') {
              try {
                const parsedData = JSON.parse(value as string);
                console.log(`  ✅ ${key}: [JSON String] ${(value as string).substring(0, 100)}...`);
                console.log(`     Parsed successfully:`, parsedData);
              } catch (e) {
                console.error(`  ❌ ${key}: [JSON String] INVALID JSON:`, value);
              }
            } else {
              console.log(`  ✅ ${key}: ${value}`);
            }
          }
        }
        
        const response = await fetch(fullUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            // Don't set Content-Type - browser will automatically set it to multipart/form-data with boundary
            // Setting it manually will break the request
          },
          body: formData,
          credentials: 'include',
        });

        // Read response body for better error handling
        let responseData;
        let responseBody = '';
        
        // Check Content-Type header
        const contentType = response.headers.get('Content-Type') || '';
        const isJson = contentType.includes('application/json');
        
        console.log('📥 Submit proposal response status:', response.status, response.statusText);
        console.log('📥 Submit proposal response Content-Type:', contentType);
        
        try {
          responseBody = await response.text();
          console.log('📥 Submit proposal response body (raw, first 500 chars):', responseBody.substring(0, 500));
          console.log('📥 Submit proposal response body length:', responseBody.length);
          
          // Try to parse as JSON only if Content-Type suggests JSON or response is empty
          if (responseBody && responseBody.trim().length > 0) {
            // Check if response looks like JSON (starts with { or [)
            const trimmedBody = responseBody.trim();
            const looksLikeJson = trimmedBody.startsWith('{') || trimmedBody.startsWith('[');
            
            if (isJson || looksLikeJson) {
              try {
                responseData = JSON.parse(responseBody);
                console.log('📥 Submit proposal API response (parsed):', responseData);
              } catch (parseError) {
                console.error('❌ Failed to parse response as JSON:', parseError);
                console.error('❌ Response body that failed to parse:', responseBody.substring(0, 200));
                // If not JSON, use the raw text as error message
                responseData = { message: responseBody.trim() || response.statusText };
              }
            } else {
              // Not JSON, treat as plain text error message
              console.warn('⚠️ Response is not JSON, treating as plain text');
              responseData = { message: responseBody.trim() || response.statusText };
            }
          } else {
            // Empty response
            console.warn('⚠️ Empty response body');
            responseData = { message: response.statusText || 'Server returned empty response' };
          }
        } catch (readError) {
          console.error('❌ Error reading response:', readError);
          return {
            success: false,
            message: `Server error: ${response.status} ${response.statusText}`,
            status: response.status
          };
        }

        if (response.ok && responseData) {
          return {
            success: true,
            data: responseData.data || responseData,
            message: responseData.message || responseData.status || 'Proposal submitted successfully',
            status: response.status || 200
          };
        }

        // Extract error message from response
        let errorMessage = 'Failed to submit proposal';
        if (responseData) {
          console.error('❌ Error response data:', responseData);
          console.error('❌ Full error object:', JSON.stringify(responseData, null, 2));
          
          // Backend returns errors in format: { status: "error message", message: "...", data: {...} }
          // Also check for "error" field in data object
          errorMessage = responseData.status || responseData.message || responseData.error || errorMessage;
          
          // Check for nested error in data field
          if (responseData.data && typeof responseData.data === 'object') {
            console.error('❌ Error data object:', responseData.data);
            if (responseData.data.error) {
              errorMessage = String(responseData.data.error);
            } else if (responseData.data.message) {
              errorMessage = String(responseData.data.message);
            }
          }
          
          // If error message is still generic, try to get more details
          if (errorMessage === 'Failed to submit proposal' && responseBody) {
            errorMessage = responseBody.trim();
          }
        } else if (responseBody) {
          errorMessage = responseBody.trim();
        }
        
        console.error('❌ Final error message:', errorMessage);

        return {
          success: false,
          message: errorMessage,
          status: response.status || 500
        };
      } else {
        // Fallback to JSON if no file (for cases where document_url is already on server)
        console.warn('⚠️ No file provided, falling back to JSON submission');
        
        // Validate document_url for JSON-only submission
        if (!data.document_url || data.document_url.trim() === '') {
          return {
            success: false,
            message: 'document_url is required when submitting without a file',
            status: 400
          };
        }
        
        // Reject blob URLs - must be a valid server file path
        if (data.document_url.startsWith('blob:') || data.document_url.startsWith('blob://')) {
          return {
            success: false,
            message: 'Blob URLs are not accepted. Please use a valid server file path or upload the file using multipart/form-data.',
            status: 400
          };
        }
        
        // Ensure document_url is a valid server path (should start with /)
        if (!data.document_url.startsWith('/')) {
          return {
            success: false,
            message: 'document_url must be a valid server file path starting with /',
            status: 400
          };
        }
        
        // Validate file extension
        const validExtensions = ['.pdf', '.docx'];
        const hasValidExtension = validExtensions.some(ext => 
          data.document_url.toLowerCase().endsWith(ext)
        );
        if (!hasValidExtension) {
          return {
            success: false,
            message: 'document_url must point to a PDF or DOCX file',
            status: 400
          };
        }
        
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
      console.error('❌ Error submitting proposal:', error);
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

  /**
   * GET /api/admin/download/proposal/{proposal_id} - Download a proposal document
   * @param proposalId - The ID of the proposal to download
   * @returns Promise that resolves when download starts (file is served directly)
   */
  async downloadProposal(proposalId: number | string): Promise<void> {
    try {
      // Validate proposal ID
      if (!proposalId || proposalId === 'undefined' || proposalId === 'null') {
        throw new Error('Invalid proposal ID: Proposal ID is required');
      }
      
      // Ensure proposalId is a valid number string
      const proposalIdStr = String(proposalId).trim();
      if (!proposalIdStr || proposalIdStr === 'undefined' || proposalIdStr === 'null') {
        throw new Error('Invalid proposal ID: Proposal ID cannot be empty');
      }
      
      console.log('📥 Downloading proposal:', proposalIdStr);
      
      const tokenData = tokenStorage.getTokenData();
      const token = tokenData?.token;
      
      if (!token) {
        throw new Error('Authentication required: Please log in to download proposals');
      }
      
      // Use direct backend URL with CORS (backend already configured with CORS headers)
      // This avoids proxy issues with binary file responses
      const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';
      const normalizedBackend = backendBase.endsWith('/api') ? backendBase.slice(0, -4) : backendBase;
      const fullUrl = `${normalizedBackend}/api/admin/download/proposal/${proposalIdStr}`;
      
      console.log('📥 Download URL (direct with CORS):', fullUrl);
      console.log('📥 Proposal ID (string):', proposalIdStr);
      console.log('📥 Has token:', !!token);
      
      // Use fetch with proper headers - CORS is handled by backend
      const response = await fetch(fullUrl, {
        method: 'GET',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
      });
      
      console.log('📥 Download response status:', response.status);
      console.log('📥 Download response statusText:', response.statusText);
      console.log('📥 Download response headers:', Object.fromEntries(response.headers.entries()));
      
      const contentType = response.headers.get('Content-Type');
      const contentLength = response.headers.get('Content-Length');
      const contentDisposition = response.headers.get('Content-Disposition');
      console.log('📥 Response Content-Type:', contentType);
      console.log('📥 Response Content-Length:', contentLength);
      console.log('📥 Response Content-Disposition:', contentDisposition);
      
      // If it's not a 200 OK, we need to check the error
      if (!response.ok) {
        // Try to get error message from response - read response body first
        let errorMessage = `Failed to download proposal: ${response.statusText} (${response.status})`;
        let responseBody = '';
        
        try {
          // Clone response to read body without consuming it
          const clonedResponse = response.clone();
          
          // Always try to read as text first to get the actual error message
          try {
            responseBody = await clonedResponse.text();
            console.error('❌ Download error response body (raw):', responseBody);
            console.error('❌ Response body length:', responseBody.length);
            
            // If response body is empty or very short, it might be a server-side panic
            if (!responseBody || responseBody.trim().length === 0) {
              console.error('⚠️ Empty response body - likely server-side panic or error');
              errorMessage = `Server error (${response.status}): The server returned an empty response. This might indicate a server-side error or panic after audit logging.`;
            }
          } catch (readError) {
            console.error('❌ Error reading response body:', readError);
            responseBody = `Server returned ${response.status} ${response.statusText}`;
          }
          
          // Check Content-Type to determine how to parse
          const responseContentType = response.headers.get('Content-Type') || '';
          
          // If Content-Type indicates JSON, try to parse as JSON
          if (responseContentType.includes('application/json') && responseBody && responseBody.trim().length > 0) {
            try {
              const errorData = JSON.parse(responseBody);
              console.error('❌ Download error response (JSON):', errorData);
              errorMessage = errorData.message || errorData.error || errorData.status || errorMessage;
              
              // Check for nested error messages
              if (errorData.data && typeof errorData.data === 'object') {
                if (errorData.data.error) {
                  errorMessage = errorData.data.error;
                } else if (errorData.data.message) {
                  errorMessage = errorData.data.message;
                }
                // Check for file path in error data
                if (errorData.data.path) {
                  console.error('❌ File path from error:', errorData.data.path);
                }
              }
            } catch (parseError) {
              // Failed to parse as JSON, treat as text
              console.error('❌ Failed to parse JSON, treating as text:', parseError);
              if (responseBody.length < 500) {
                errorMessage = responseBody.trim();
              } else {
                errorMessage = `Server error: ${responseBody.substring(0, 200)}...`;
              }
            }
          } 
          // If Content-Type is text/plain, use it directly as the error message
          else if (responseContentType.includes('text/plain') || responseContentType.includes('text/html')) {
            console.error('❌ Download error response (text/plain):', responseBody);
            if (responseBody && responseBody.trim().length > 0) {
              errorMessage = responseBody.trim();
            } else {
              errorMessage = `Internal Server Error: The server returned a ${response.status} error with no error message.`;
            }
          }
          // Try to parse as JSON anyway if it looks like JSON
          else if (responseBody && responseBody.trim().length > 0) {
            try {
              // Check if it starts with { or [ which indicates JSON
              const trimmed = responseBody.trim();
              if ((trimmed.startsWith('{') || trimmed.startsWith('[')) && (trimmed.endsWith('}') || trimmed.endsWith(']'))) {
                const errorData = JSON.parse(responseBody);
                console.error('❌ Download error response (JSON - auto-detected):', errorData);
                errorMessage = errorData.message || errorData.error || errorData.status || errorMessage;
                
                if (errorData.data && typeof errorData.data === 'object') {
                  if (errorData.data.error) {
                    errorMessage = errorData.data.error;
                  } else if (errorData.data.message) {
                    errorMessage = errorData.data.message;
                  }
                  if (errorData.data.path) {
                    console.error('❌ File path from error:', errorData.data.path);
                  }
                }
              } else {
                // Not JSON, use as text
                if (responseBody.length < 500) {
                  errorMessage = responseBody.trim();
                } else {
                  errorMessage = `Server error: ${responseBody.substring(0, 200)}...`;
                }
                console.error('❌ Download error response (text, not JSON):', responseBody);
              }
            } catch (parseError) {
              // Not JSON, use as text
              if (responseBody.length < 500) {
                errorMessage = responseBody.trim();
              } else {
                errorMessage = `Server error: ${responseBody.substring(0, 200)}...`;
              }
              console.error('❌ Download error response (text, not JSON):', responseBody);
            }
          } else if (response.status === 500) {
            // 500 with empty body usually means panic or internal server error
            errorMessage = `Internal Server Error (500): The server encountered an error while serving the file. This might be a file path issue or file serving error. Please check server logs.`;
          }
          
          // Also check Content-Type header for JSON
          const contentType = response.headers.get('Content-Type');
          if (contentType && contentType.includes('application/json') && !responseBody) {
            try {
              const errorData = await response.json();
              console.error('❌ Download error response (from Content-Type):', errorData);
              errorMessage = errorData.message || errorData.error || errorData.status || errorMessage;
            } catch (e) {
              console.warn('⚠️ Could not parse JSON from Content-Type header:', e);
            }
          }
        } catch (e) {
          // Response reading failed, use status text
          console.warn('⚠️ Could not read error response:', e);
          if (response.status === 500) {
            errorMessage = `Internal Server Error: The server encountered an error. Based on your logs, the audit log was written successfully, but file serving failed. This might indicate a file path or file serving issue.`;
          } else {
            errorMessage = `Server returned ${response.status} ${response.statusText}`;
          }
        }
        
        console.error('❌ Download failed - Full details:', {
          status: response.status,
          statusText: response.statusText,
          proposalId: proposalIdStr,
          url: fullUrl,
          errorMessage: errorMessage,
          responseBody: responseBody ? responseBody.substring(0, 1000) : '(empty)', // First 1000 chars for debugging
          contentType: response.headers.get('Content-Type'),
          allHeaders: Object.fromEntries(response.headers.entries())
        });
        
        // Also log to browser console for easy debugging
        console.group('🔴 Download Error Details');
        console.log('URL:', fullUrl);
        console.log('Status:', response.status, response.statusText);
        console.log('Error Message:', errorMessage);
        console.log('Response Body:', responseBody);
        console.log('Headers:', Object.fromEntries(response.headers.entries()));
        console.groupEnd();
        
        // Check if it's a "no downloadable file" error - handle gracefully
        const errorLower = errorMessage.toLowerCase();
        if (errorLower.includes('does not have') || 
            errorLower.includes('no downloadable') ||
            errorLower.includes('no downloadable file') ||
            errorLower.includes('proposal does not have') ||
            errorLower.includes('not have a downloadable') ||
            errorLower.includes('doesn\'t have') ||
            errorLower.includes('missing file') ||
            errorLower.includes('file not found')) {
          // Throw user-friendly message
          throw new Error('This proposal does not have a downloadable document.');
        }
        
        // Check if the error is related to blob URLs (files were not properly uploaded)
        // The database has blob URLs stored instead of actual file paths
        if (response.status === 500 && (
          errorLower.includes('blob') ||
          errorLower.includes('invalid file path') ||
          errorLower.includes('cannot access') ||
          responseBody.includes('blob:') ||
          responseBody.includes('blob://')
        )) {
          throw new Error('Document upload issue: The document was stored with a temporary URL. Please contact support to re-upload the document.');
        }
        
        // Include more details in error message for debugging
        throw new Error(errorMessage || `Backend error: ${response.status} ${response.statusText}`);
      }
      
      // Get the filename from Content-Disposition header (already declared above)
      let filename = `proposal_${proposalId}.pdf`;
      if (contentDisposition) {
        // Try multiple patterns to extract filename
        let matches = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (matches && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
        } else {
          // Try alternative pattern
          matches = contentDisposition.match(/filename\*=UTF-8''(.+)/);
          if (matches && matches[1]) {
            filename = decodeURIComponent(matches[1]);
          } else {
            // Try simple filename= pattern
            matches = contentDisposition.match(/filename=(.+)/);
            if (matches && matches[1]) {
              filename = matches[1].replace(/['"]/g, '').trim();
            }
          }
        }
      }
      
      console.log('📥 Filename from header:', filename);
      
      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      console.log('✅ Proposal downloaded successfully');
    } catch (error) {
      console.error('❌ Error downloading proposal:', error);
      throw error;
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