import { apiClient } from './apiClient';

/************************************************************************************************************* 
   ************************************************************************************************************** 
   ***************                                                                              *****************
   ***************                              SYSTEM ADMIN API                                *****************
   ***************                                                                              *****************
   **************************************************************************************************************
   *************************************************************************************************************/
	//System admin code goes here
	//System admin code goes here



   /************************************************************************************************************* 
   ************************************************************************************************************** 
   ***************                                                                              *****************
   ***************                           OPERATIONS ADMIN API                               *****************
   ***************                                                                              *****************
   **************************************************************************************************************
   *************************************************************************************************************/

// =====================================================
//                    TYPE DEFINITIONS
// =====================================================

export interface ProgressEntityData {
    id: number;
    entity_name: string;
    entity_type: string;
    status: string;
    performance: number;
    progress_type: string;
    cohort_id: number | null;
    cohort_name?: string;
    start_date?: string;
    end_date?: string;
    assigned_to: number | null;
    is_archived: boolean;
    created_at: string;
    updated_at: string;
}

export interface GetProgressEntitiesResponse {
    success: boolean;
    message?: string;
    data?: {
        count: number;
        data: ProgressEntityData[];
    };
    status?: number;
}

export interface UpdateProgressEntityPayload {
    entity_name: string;
    status: string;
    performance: number;
    progress_type: string;
    is_archived: boolean;
    cohort_id: number;
    assigned_to_id: number;
}

export interface UpdateProgressEntityResponse {
    success: boolean;
    message?: string;
    data?: ProgressEntityData;
    status?: number;
}

// =====================================================
//             OPERATIONS ADMIN PROGRESS ENTITY API
// =====================================================

export const operationsAdminProgressEntityApi = {
    /**
     * GET /api/admin/progress - Get all progress entities (operations admin)
     */
    async getProgressEntities(): Promise<GetProgressEntitiesResponse> {
        try {
            const response = await apiClient.get<any>('/api/admin/progress');
            console.log('📥 API response:', response);
            
            const backendResponse = response.data;
            console.log('📥 Backend response data:', backendResponse);
            
            // Handle the actual backend response format: { data: { count: number, data: [...] }, status: "...", status_code: 200 }
            if (backendResponse && backendResponse.data && backendResponse.data.data && Array.isArray(backendResponse.data.data)) {
                console.log('📊 Found progress entities:', backendResponse.data.count);
                
                return {
                    success: true,
                    data: {
                        count: backendResponse.data.count || backendResponse.data.data.length,
                        data: backendResponse.data.data
                    },
                    message: backendResponse.status || 'Progress entities retrieved successfully',
                    status: backendResponse.status_code || 200
                };
            }
            
            // Fallback for other formats
            return {
                success: false,
                message: response.message || 'Failed to fetch progress entities',
                status: response.status || 500
            };
        } catch (error) {
            console.error('❌ Error fetching progress entities:', error);
            return {
                success: false,
                message: error instanceof Error ? error.message : 'Failed to fetch progress entities',
                status: 500
            };
        }
    },

    /**
     * PATCH /api/admin/tracking/progress/{id} - Update a progress entity (operations admin)
     */
    async updateProgressEntity(id: number, payload: Omit<UpdateProgressEntityPayload, 'assigned_to_id'>): Promise<UpdateProgressEntityResponse> {
        try {
            console.log('📤 Updating progress entity:', {
                id,
                entity_name: payload.entity_name,
                status: payload.status,
                performance: payload.performance,
                progress_type: payload.progress_type,
                url: `/api/admin/tracking/progress/${id}`
            });

            const response = await apiClient.request<ProgressEntityData>(`/api/admin/tracking/progress/${id}`, {
                method: 'PUT',
                requireAuth: true,
                body: payload,
            });

            console.log('📥 Update response:', response);

            if (response.success && response.data) {
                return {
                    success: true,
                    data: response.data,
                    message: response.message || 'Progress entity updated successfully',
                    status: response.status || 200
                };
            }

            return {
                success: false,
                message: response.message || 'Failed to update progress entity',
                status: response.status || 500
            };
        } catch (error) {
            console.error('❌ Error updating progress entity:', error);
            return {
                success: false,
                message: error instanceof Error ? error.message : 'Failed to update progress entity',
                status: 500
            };
        }
    },
};




   /*************************************************************************************************************
   **************************************************************************************************************
   ***************                                                                              *****************
   ***************                                SUPERVISOR API                                *****************
   ***************                                                                              *****************
   ************************************************************************************************************** 
   *************************************************************************************************************/

// =====================================================
//             SUPERVISOR PROGRESS ENTITY API
// =====================================================

export interface GetSupervisorProgressEntitiesOptions {
    entity_type?: string;
    cohort_id?: number | string;
}

export const supervisorProgressEntityApi = {
    /**
     * GET /api/supervisor/progress - Get progress entities for supervisor
     * @param options - Optional query parameters: entity_type, cohort_id
     */
    async getProgressEntities(options?: GetSupervisorProgressEntitiesOptions): Promise<GetProgressEntitiesResponse> {
        try {
            // Build query parameters
            const queryParams = new URLSearchParams();
            if (options?.entity_type) {
                queryParams.append('entity_type', options.entity_type);
            }
            if (options?.cohort_id !== undefined) {
                queryParams.append('cohort_id', options.cohort_id.toString());
            }

            const endpoint = `/api/supervisor/progress${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
            
            console.log('📤 Supervisor fetching progress entities:', {
                url: endpoint,
                options
            });

            const response = await apiClient.get<any>(endpoint);
            console.log('📥 API response:', response);
            
            const backendResponse = response.data;
            console.log('📥 Backend response data:', backendResponse);
            
            // Handle the backend response format: { status: "...", status_code: 200, data: { count: number, data: [...] } }
            if (backendResponse && backendResponse.data && backendResponse.data.data && Array.isArray(backendResponse.data.data)) {
                console.log('📊 Found progress entities:', backendResponse.data.count);
                
                return {
                    success: true,
                    data: {
                        count: backendResponse.data.count || backendResponse.data.data.length,
                        data: backendResponse.data.data
                    },
                    message: backendResponse.status || 'Progress entities retrieved successfully',
                    status: backendResponse.status_code || response.status || 200
                };
            }
            
            // Handle case where response.data is directly an array (fallback)
            if (Array.isArray(backendResponse?.data)) {
                console.log('📊 Found progress entities (direct array):', backendResponse.data.length);
                
                return {
                    success: true,
                    data: {
                        count: backendResponse.data.length,
                        data: backendResponse.data
                    },
                    message: backendResponse.status || 'Progress entities retrieved successfully',
                    status: backendResponse.status_code || response.status || 200
                };
            }
            
            // Fallback for other formats
            return {
                success: false,
                message: response.message || backendResponse?.status || 'Failed to fetch progress entities',
                status: response.status || backendResponse?.status_code || 500
            };
        } catch (error) {
            console.error('❌ Error fetching progress entities:', error);
            return {
                success: false,
                message: error instanceof Error ? error.message : 'Failed to fetch progress entities',
                status: 500
            };
        }
    },
};





   /*************************************************************************************************************
   **************************************************************************************************************
   ***************                                                                              ***************** 
   ***************                                 MENTOR API                                   *****************
   ***************                                                                              *****************
   ************************************************************************************************************** 
   *************************************************************************************************************/
	//Mentor code goes here
	//Mentor code goes here






   /*************************************************************************************************************
   **************************************************************************************************************
   ***************                                                                              ***************** 
   ***************                                STUDENT API                                   *****************
   ***************                                                                              *****************
   ************************************************************************************************************** 
   *************************************************************************************************************/
	//Student code goes here
	//Student code goes here