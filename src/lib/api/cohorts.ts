import { apiClient, ApiResponse } from './apiClient';
import { 
  Cohort, 
  CohortMember, 
  CreateCohortRequest, 
  UpdateCohortRequest, 
  CohortFilters, 
  CohortStats,
  CohortApiResponse 
} from '../../types/cohort';

// Helper function to transform backend cohort data to frontend format
const transformCohortData = (backendCohort: any): Cohort => {
  console.log('🔄 Transforming individual cohort:', backendCohort);
  
  const transformed = {
    id: backendCohort.cohort_id?.toString() || backendCohort.id?.toString() || '',
    name: backendCohort.name || '',
    description: backendCohort.description || '',
    startDate: backendCohort.start_date || backendCohort.startDate || '',
    endDate: backendCohort.end_date || backendCohort.endDate || '',
    status: backendCohort.status || 'active',
    currentMembers: backendCohort.current_members || backendCohort.currentMembers || 0,
    maxMembers: backendCohort.max_members || backendCohort.maxMembers,
    department: backendCohort.department,
    program: backendCohort.program,
    tags: backendCohort.tags,
    createdBy: backendCohort.created_by ? 
      `${backendCohort.created_by.first_name || ''} ${backendCohort.created_by.last_name || ''}`.trim() :
      backendCohort.createdBy || '',
    createdAt: backendCohort.created_at || backendCohort.createdAt || '',
    updatedAt: backendCohort.updated_at || backendCohort.updatedAt || backendCohort.created_at || backendCohort.createdAt || '',
  };
  
  console.log('✨ Transformed cohort:', transformed);
  return transformed;
};

// Helper function to transform backend response
const transformCohortResponse = (response: any): CohortApiResponse<Cohort[]> => {
  console.log('🔄 Transforming backend response:', response);
  
  // Check if response.data has cohorts (raw backend format)
  if (response.data && response.data.cohorts) {
    // Backend returns { data: { cohorts: [...] } }
    console.log('📊 Found cohorts in response.data.cohorts:', response.data.cohorts);
    console.log('📊 Cohorts array length:', response.data.cohorts.length);
    console.log('📊 First cohort:', response.data.cohorts[0]);
    
    const transformedCohorts = response.data.cohorts.map((cohort: any, index: number) => {
      console.log(`🔄 Transforming cohort ${index}:`, cohort);
      return transformCohortData(cohort);
    });
    console.log('✨ Transformed cohorts:', transformedCohorts);
    
    const result = {
      success: true,
      data: transformedCohorts,
      message: response.data.status || 'Cohorts retrieved successfully',
      status: response.data.status_code || 200
    };
    
    console.log('🎯 Final transformed response:', result);
    return result;
  } else if (response.data && response.data.data && response.data.data.cohorts) {
    // API client wrapped the response, so backend data is nested
    console.log('📊 Found cohorts in response.data.data.cohorts:', response.data.data.cohorts);
    console.log('📊 Cohorts array length:', response.data.data.cohorts.length);
    console.log('📊 First cohort:', response.data.data.cohorts[0]);
    
    const transformedCohorts = response.data.data.cohorts.map((cohort: any, index: number) => {
      console.log(`🔄 Transforming cohort ${index}:`, cohort);
      return transformCohortData(cohort);
    });
    console.log('✨ Transformed cohorts:', transformedCohorts);
    
    const result = {
      success: true,
      data: transformedCohorts,
      message: response.data.data.status || 'Cohorts retrieved successfully',
      status: response.data.data.status_code || 200
    };
    
    console.log('🎯 Final transformed response:', result);
    return result;
  } else if (Array.isArray(response.data)) {
    // Backend returns { data: [...] }
    const transformedCohorts = response.data.map(transformCohortData);
    return {
      success: true,
      data: transformedCohorts,
      message: response.status || 'Cohorts retrieved successfully',
      status: response.status_code || 200
    };
  } else {
    // Fallback for other formats
    return {
      success: response.success || false,
      data: response.data ? [transformCohortData(response.data)] : [],
      message: response.message || response.status || 'Unknown response format',
      status: response.status || response.status_code || 500
    };
  }
};

// Admin Cohort APIs
export const adminCohortApi = {
  // GET /api/admin/cohorts - Get all cohorts (admin)
  async getCohorts(filters?: CohortFilters): Promise<CohortApiResponse<Cohort[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/admin/cohorts${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformCohortResponse(response);
  },

  // POST /api/admin/cohorts - Create new cohort (admin)
  async createCohort(data: CreateCohortRequest): Promise<CohortApiResponse<Cohort>> {
    console.log('🚀 Creating cohort with data:', data);
    
    // Transform frontend data to backend format
    const backendData = {
      name: data.name,
      description: data.description,
      start_date: data.startDate,
      end_date: data.endDate,
      max_members: data.maxMembers,
      department: data.department,
      program: data.program,
      tags: data.tags
    };
    
    console.log('🔄 Transformed data for backend:', backendData);
    const response = await apiClient.post<any>('/api/admin/cohorts', backendData);
    console.log('📥 Create cohort response:', response);
    
    if (response.success && response.data) {
      // Transform the created cohort data
      const transformedCohort = transformCohortData(response.data);
      console.log('✨ Transformed created cohort:', transformedCohort);
      
      return {
        success: true,
        data: transformedCohort,
        message: response.message || 'Cohort created successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // GET /api/admin/cohorts/{cohort_id} - Get specific cohort (admin)
  async getCohortById(cohortId: string): Promise<CohortApiResponse<Cohort>> {
    const response = await apiClient.get<any>(`/api/admin/cohorts/${cohortId}`);
    if (response.data) {
      return {
        success: response.success,
        data: transformCohortData(response.data),
        message: response.message,
        status: response.status
      };
    }
    return response;
  },

  // PUT /api/admin/cohorts/{cohort_id} - Update cohort (admin)
  async updateCohort(cohortId: string, data: UpdateCohortRequest): Promise<CohortApiResponse<Cohort>> {
    console.log('🔄 Updating admin cohort with data:', data);
    
    // Transform frontend data to backend format
    const backendData: any = {};
    if (data.name !== undefined) backendData.name = data.name;
    if (data.description !== undefined) backendData.description = data.description;
    if (data.startDate !== undefined) backendData.start_date = data.startDate;
    if (data.endDate !== undefined) backendData.end_date = data.endDate;
    if (data.maxMembers !== undefined) backendData.max_members = data.maxMembers;
    if (data.department !== undefined) backendData.department = data.department;
    if (data.program !== undefined) backendData.program = data.program;
    if (data.tags !== undefined) backendData.tags = data.tags;
    
    console.log('🔄 Transformed update data for backend:', backendData);
    const response = await apiClient.put<any>(`/api/admin/cohorts/${cohortId}`, backendData);
    
    if (response.success && response.data) {
      const transformedCohort = transformCohortData(response.data);
      return {
        success: true,
        data: transformedCohort,
        message: response.message || 'Cohort updated successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // DELETE /api/admin/cohorts - Delete single cohort (admin)
  async deleteCohort(cohortId: string): Promise<CohortApiResponse<void>> {
    console.log('🗑️ Deleting admin cohort with ID:', cohortId);
    console.log('🌐 Making DELETE request to: /api/admin/cohorts');
    
    // Convert string ID to number
    const numericId = parseInt(cohortId, 10);
    console.log('📤 Request body:', { cohort_ids: [numericId] });
    
    try {
      const response = await apiClient.request<any>('/api/admin/cohorts', {
        method: 'DELETE',
        body: { cohort_ids: [numericId] }
      });
      
      console.log('📥 Delete cohort response:', response);
      return response;
    } catch (error) {
      console.error('❌ Delete cohort error:', error);
      throw error;
    }
  },

  // DELETE /api/admin/cohorts - Delete multiple cohorts (admin)
  async deleteCohorts(cohortIds: string[]): Promise<CohortApiResponse<any>> {
    console.log('🗑️ Deleting admin cohorts with IDs:', cohortIds);
    console.log('🌐 Making DELETE request to: /api/admin/cohorts');
    
    // Convert string IDs to numbers
    const numericIds = cohortIds.map(id => parseInt(id, 10));
    console.log('📤 Request body:', { cohort_ids: numericIds });
    
    try {
      const response = await apiClient.request<any>('/api/admin/cohorts', {
        method: 'DELETE',
        body: { cohort_ids: numericIds }
      });
      
      console.log('📥 Delete cohorts response:', response);
      return response;
    } catch (error) {
      console.error('❌ Delete cohorts error:', error);
      throw error;
    }
  },

  // GET /api/admin/cohorts/stats - Get cohort statistics (admin)
  async getCohortStats(): Promise<CohortApiResponse<CohortStats>> {
    return apiClient.get<CohortStats>('/api/admin/cohorts/stats');
  },

  // POST /api/admin/cohorts/{cohort_id}/supervisors - Assign supervisors to cohort (admin)
  async assignSupervisors(cohortId: string, supervisorIds: string[]): Promise<CohortApiResponse<void>> {
    console.log('👥 Assigning supervisors to cohort:', cohortId, supervisorIds);
    
    try {
      const response = await apiClient.post<any>(`/api/admin/cohorts/${cohortId}/supervisors`, {
        supervisor_ids: supervisorIds
      });
      
      console.log('📥 Assign supervisors response:', response);
      return response;
    } catch (error) {
      console.error('❌ Assign supervisors error:', error);
      throw error;
    }
  },

  // DELETE /api/admin/cohorts/{cohort_id}/supervisors - Remove supervisors from cohort (admin)
  async removeSupervisors(cohortId: string, supervisorIds: string[]): Promise<CohortApiResponse<void>> {
    console.log('👥 Removing supervisors from cohort:', cohortId, supervisorIds);
    
    try {
      const response = await apiClient.delete<any>(`/api/admin/cohorts/${cohortId}/supervisors`, {
        supervisor_ids: supervisorIds
      });
      
      console.log('📥 Remove supervisors response:', response);
      return response;
    } catch (error) {
      console.error('❌ Remove supervisors error:', error);
      throw error;
    }
  },
};

// Supervisor Cohort APIs
export const supervisorCohortApi = {
  // GET /api/supervisor/cohorts - Get supervisor's cohorts
  async getCohorts(filters?: CohortFilters): Promise<CohortApiResponse<Cohort[]>> {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const endpoint = `/api/supervisor/cohorts${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get<any>(endpoint);
    return transformCohortResponse(response);
  },

  // POST /api/supervisor/cohorts - Create new cohort (supervisor)
  async createCohort(data: CreateCohortRequest): Promise<CohortApiResponse<Cohort>> {
    console.log('🚀 Creating supervisor cohort with data:', data);
    
    // Transform frontend data to backend format
    const backendData = {
      name: data.name,
      description: data.description,
      start_date: data.startDate,
      end_date: data.endDate,
      max_members: data.maxMembers,
      department: data.department,
      program: data.program,
      tags: data.tags
    };
    
    console.log('🔄 Transformed supervisor data for backend:', backendData);
    const response = await apiClient.post<any>('/api/supervisor/cohorts', backendData);
    console.log('📥 Create supervisor cohort response:', response);
    
    if (response.success && response.data) {
      // Transform the created cohort data
      const transformedCohort = transformCohortData(response.data);
      console.log('✨ Transformed created supervisor cohort:', transformedCohort);
      
      return {
        success: true,
        data: transformedCohort,
        message: response.message || 'Cohort created successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // GET /api/supervisor/cohorts/{cohort_id} - Get specific cohort (supervisor)
  async getCohortById(cohortId: string): Promise<CohortApiResponse<Cohort>> {
    return apiClient.get<Cohort>(`/api/supervisor/cohorts/${cohortId}`);
  },

  // PUT /api/supervisor/cohorts/{cohort_id} - Update cohort (supervisor)
  async updateCohort(cohortId: string, data: UpdateCohortRequest): Promise<CohortApiResponse<Cohort>> {
    console.log('🔄 Updating supervisor cohort with data:', data);
    
    // Transform frontend data to backend format
    const backendData: any = {};
    if (data.name !== undefined) backendData.name = data.name;
    if (data.description !== undefined) backendData.description = data.description;
    if (data.startDate !== undefined) backendData.start_date = data.startDate;
    if (data.endDate !== undefined) backendData.end_date = data.endDate;
    if (data.maxMembers !== undefined) backendData.max_members = data.maxMembers;
    if (data.department !== undefined) backendData.department = data.department;
    if (data.program !== undefined) backendData.program = data.program;
    if (data.tags !== undefined) backendData.tags = data.tags;
    
    console.log('🔄 Transformed supervisor update data for backend:', backendData);
    const response = await apiClient.put<any>(`/api/supervisor/cohorts/${cohortId}`, backendData);
    
    if (response.success && response.data) {
      const transformedCohort = transformCohortData(response.data);
      return {
        success: true,
        data: transformedCohort,
        message: response.message || 'Cohort updated successfully',
        status: response.status
      };
    }
    
    return response;
  },

  // DELETE /api/supervisor/cohorts - Delete single cohort (supervisor)
  async deleteCohort(cohortId: string): Promise<CohortApiResponse<void>> {
    console.log('🗑️ Deleting supervisor cohort with ID:', cohortId);
    console.log('🌐 Making DELETE request to: /api/supervisor/cohorts');
    
    // Convert string ID to number
    const numericId = parseInt(cohortId, 10);
    console.log('📤 Request body:', { cohort_ids: [numericId] });
    
    try {
      const response = await apiClient.request<any>('/api/supervisor/cohorts', {
        method: 'DELETE',
        body: { cohort_ids: [numericId] }
      });
      
      console.log('📥 Delete supervisor cohort response:', response);
      return response;
    } catch (error) {
      console.error('❌ Delete supervisor cohort error:', error);
      throw error;
    }
  },

  // DELETE /api/supervisor/cohorts - Delete multiple cohorts (supervisor)
  async deleteCohorts(cohortIds: string[]): Promise<CohortApiResponse<any>> {
    console.log('🗑️ Deleting supervisor cohorts with IDs:', cohortIds);
    console.log('🌐 Making DELETE request to: /api/supervisor/cohorts');
    
    // Convert string IDs to numbers
    const numericIds = cohortIds.map(id => parseInt(id, 10));
    console.log('📤 Request body:', { cohort_ids: numericIds });
    
    try {
      const response = await apiClient.request<any>('/api/supervisor/cohorts', {
        method: 'DELETE',
        body: { cohort_ids: numericIds }
      });
      
      console.log('📥 Delete supervisor cohorts response:', response);
      return response;
    } catch (error) {
      console.error('❌ Delete supervisor cohorts error:', error);
      throw error;
    }
  },
};

// Student Cohort APIs
export const studentCohortApi = {
  // GET /api/student/cohorts - Get student's cohorts
  async getCohorts(): Promise<CohortApiResponse<Cohort[]>> {
    const response = await apiClient.get<any>('/api/student/cohorts');
    return transformCohortResponse(response);
  },

  // GET /api/student/cohorts/{cohort_id} - Get specific cohort (student)
  async getCohortById(cohortId: string): Promise<CohortApiResponse<Cohort>> {
    const response = await apiClient.get<any>(`/api/student/cohorts/${cohortId}`);
    if (response.data) {
      return {
        success: response.success,
        data: transformCohortData(response.data),
        message: response.message,
        status: response.status
      };
    }
    return response;
  },
};

// Mentor Cohort APIs
export const mentorCohortApi = {
  // GET /api/mentor/cohorts - Get mentor's cohorts
  async getCohorts(): Promise<CohortApiResponse<Cohort[]>> {
    const response = await apiClient.get<any>('/api/mentor/cohorts');
    return transformCohortResponse(response);
  },

  // GET /api/mentor/cohorts/{cohort_id} - Get specific cohort (mentor)
  async getCohortById(cohortId: string): Promise<CohortApiResponse<Cohort>> {
    const response = await apiClient.get<any>(`/api/mentor/cohorts/${cohortId}`);
    if (response.data) {
      return {
        success: response.success,
        data: transformCohortData(response.data),
        message: response.message,
        status: response.status
      };
    }
    return response;
  },
};

// Legacy function for backward compatibility
export async function getMentorCohorts(mentorId: string) {
  const response = await mentorCohortApi.getCohorts();
  if (!response.success) {
    throw new Error(response.message || "Failed to fetch cohorts");
  }
  return response.data || [];
}