import { apiClient } from './apiClient';





// =====================================================
//                    TYPE DEFINITIONS
// =====================================================

export interface CreateProgressEntityRequest {
    cohort_id: number;
    progress_type: string;
    assigned_to_id: number;
}

export interface CreateProgressEntityResponse {
    success: boolean;
    message: string;
    data?: any;
    status?: number;
}

export interface UpdateProgressEntityRequest {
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
    message: string;
    data?: any;
    status?: number;
}

export interface ProgressEntity {
    id: number;
    entity_name: string;
    entity_type: string;
    status: string;
    performance: number | null;
    progress_type: string;
    cohort_id: number;
    cohort_name: string;
    start_date: string;
    end_date: string;
    assigned_to: number | null;
    is_archived: boolean;
    created_at: string;
    updated_at: string;
}

export interface GetAllProgressEntitiesResponse {
    success: boolean;
    message: string;
    data?: ProgressEntity[];
    count?: number;
    status?: number;
}

export interface ManageProgressEntitiesRequest {
    entity_ids: number[];
    action: 'archive' | 'unarchive' | 'delete';
}

export interface ManageProgressEntitiesResponse {
    success: boolean;
    message: string;
    data?: any;
    status?: number;
}

export interface CreateProgressItemRequest {
    entity_id: number;
    phase_name: string;
    status: string;
    progress_type?: string;
}

export interface CreateProgressItemResponse {
    success: boolean;
    message: string;
    data?: any;
    status?: number;
}

export interface UpdateProgressItemRequest {
    phase_name: string;
    student_status: string;
    verified_status: string;
    weight: number;
    due_date: string;
    completed_at: string;
    assigned_to_id: number;
    is_archived: boolean;
}

export interface UpdateProgressItemResponse {
    success: boolean;
    message: string;
    data?: any;
    status?: number;
}

export interface ManageProgressItemsRequest {
    item_ids: number[];
    action: 'archive' | 'unarchive' | 'delete';
}

export interface ManageProgressItemsResponse {
    success: boolean;
    message: string;
    data?: any;
    status?: number;
}

export interface ProgressItem {
    id: number;
    entity_id: number;
    parent_id: number | null;
    phase_name: string;
    progress_type: string;
    status: string;
    student_status: string;
    verified_status: string;
    weight: number;
    due_date: string;
    completed_at: string | null;
    assigned_to_id: number;
    team_ref_id: number;
    is_archived: boolean;
    created_at: string;
    updated_at: string;
}

export interface GetAllProgressItemsResponse {
    success: boolean;
    message: string;
    data?: ProgressItem[];
    count?: number;
    status?: number;
}

export interface GetStudentProgressEntitiesOptions {
    cohort_id?: number | string;
    entity_type?: string;
}

export interface StudentProgressEntitiesResponse {
    success: boolean;
    message: string;
    status?: number;
    data: any[];
    count?: number;
}

export interface GetStudentProgressItemsOptions {
    cohort_id?: number | string;
    page?: number | string;
    limit?: number | string;
}

export interface StudentUpdateProgressItemRequest {
    phase_name?: string;
    student_status?: string;
    verified_status?: string;
    weight?: number;
    due_date?: string;
    completed_at?: string;
    assigned_to_id?: number;
    is_archived?: boolean;
}

export interface GetStudentTeamProgressOptions {
    cohort_id?: number | string;
    page?: number | string;
    limit?: number | string;
}

export interface CreateTeamProgressItemRequest {
    entity_id: number;
    phase_name: string;
    status: string;
    progress_type?: string;
    team_ref_id?: number;
    assigned_to_id?: number;
    weight?: number;
    due_date?: string;
}

export interface StudentUpdateTeamProgressItemRequest {
    phase_name?: string;
    progress_type?: string;
    status?: string;
    weight?: number;
    due_date?: string;
}








// =====================================================
//                    HELPER FUNCTIONS
// =====================================================

const createErrorResponse = (error: unknown, defaultMessage: string): CreateProgressEntityResponse => {
    console.error('❌ Progress Entity Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createUpdateErrorResponse = (error: unknown, defaultMessage: string): UpdateProgressEntityResponse => {
    console.error('❌ Update Progress Entity Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createGetAllErrorResponse = (error: unknown, defaultMessage: string): GetAllProgressEntitiesResponse => {
    console.error('❌ Get All Progress Entities API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage,
        data: [],
        count: 0
    };
};

const createManageErrorResponse = (error: unknown, defaultMessage: string): ManageProgressEntitiesResponse => {
    console.error('❌ Manage Progress Entities API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createProgressItemErrorResponse = (error: unknown, defaultMessage: string): CreateProgressItemResponse => {
    console.error('❌ Progress Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createUpdateProgressItemErrorResponse = (error: unknown, defaultMessage: string): UpdateProgressItemResponse => {
    console.error('❌ Update Progress Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createManageProgressItemsErrorResponse = (error: unknown, defaultMessage: string): ManageProgressItemsResponse => {
    console.error('❌ Manage Progress Items API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createGetAllProgressItemsErrorResponse = (error: unknown, defaultMessage: string): GetAllProgressItemsResponse => {
    console.error('❌ Get All Progress Items API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage,
        data: [],
        count: 0
    };
};

const createSupervisorGetAllErrorResponse = (error: unknown, defaultMessage: string): GetAllProgressEntitiesResponse => {
    console.error('❌ Supervisor Get Progress Entities API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage,
        data: [],
        count: 0
    };
};

const createMentorGetAllErrorResponse = (error: unknown, defaultMessage: string): GetAllProgressEntitiesResponse => {
    console.error('❌ Mentor Get Progress Entities API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage,
        data: [],
        count: 0
    };
};

const createStudentGetAllErrorResponse = (error: unknown, defaultMessage: string): GetAllProgressEntitiesResponse => {
    console.error('❌ Student Get Progress Entities API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage,
        data: [],
        count: 0
    };
};

const createSystemAdminGetAllErrorResponse = (error: unknown, defaultMessage: string): GetAllProgressEntitiesResponse => {
    console.error('❌ System Admin Get Progress Entities API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage,
        data: [],
        count: 0
    };
};

const createSystemAdminGetAllProgressItemsErrorResponse = (error: unknown, defaultMessage: string): GetAllProgressItemsResponse => {
    console.error('❌ System Admin Get Progress Items API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage,
        data: [],
        count: 0
    };
};

const createSupervisorGetAllProgressItemsErrorResponse = (error: unknown, defaultMessage: string): GetAllProgressItemsResponse => {
    console.error('❌ Supervisor Get Progress Items API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage,
        data: [],
        count: 0
    };
};

const createMentorGetAllProgressItemsErrorResponse = (error: unknown, defaultMessage: string): GetAllProgressItemsResponse => {
    console.error('❌ Mentor Get Progress Items API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage,
        data: [],
        count: 0
    };
};

const createSupervisorCreateProgressItemErrorResponse = (error: unknown, defaultMessage: string): CreateProgressItemResponse => {
    console.error('❌ Supervisor Create Progress Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createMentorCreateProgressItemErrorResponse = (error: unknown, defaultMessage: string): CreateProgressItemResponse => {
    console.error('❌ Mentor Create Progress Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createStudentCreateProgressItemErrorResponse = (error: unknown, defaultMessage: string): CreateProgressItemResponse => {
    console.error('❌ Student Create Progress Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createSupervisorUpdateProgressItemErrorResponse = (error: unknown, defaultMessage: string): UpdateProgressItemResponse => {
    console.error('❌ Supervisor Update Progress Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createMentorUpdateProgressItemErrorResponse = (error: unknown, defaultMessage: string): UpdateProgressItemResponse => {
    console.error('❌ Mentor Update Progress Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};

const createStudentUpdateProgressItemErrorResponse = (error: unknown, defaultMessage: string): UpdateProgressItemResponse => {
    console.error('❌ Student Update Progress Item API Error:', error);

    return {
        success: false,
        message: error instanceof Error ? error.message : defaultMessage
    };
};







/************************************************************************************************************* 
   ************************************************************************************************************** 
   ***************                                                                              *****************
   ***************                              SYSTEM ADMIN API                                *****************
   ***************                                                                              *****************
   **************************************************************************************************************
   *************************************************************************************************************/

// =====================================================
//             SYSTEM ADMIN PROGRESS ENTITY API
// =====================================================

export const systemAdminProgressEntityApi = {

    async getProgressEntities(): Promise<GetAllProgressEntitiesResponse> {
        try {
            console.log('📤 System Admin fetching all progress entities:', {
                url: '/api/admin/progress'
            });

            const response = await apiClient.request('/api/admin/tracking/progress', {
                method: 'GET',
                requireAuth: true,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message,
                count: response.data?.count || 0
            });

            if (response.success && response.data) {
                // Normalize various backend response shapes
                // Possible shapes observed:
                // 1) { data: { data: [...] , count } }
                // 2) { data: { entities: [...] } }
                // 3) { entities: [...] }
                // 4) [ ... ]
                const backend = response.data;
                let entities: any[] | undefined;
                let count: number | undefined = backend.count;

                if (Array.isArray(backend)) {
                    entities = backend;
                    count = backend.length;
                } else if (Array.isArray(backend?.data)) {
                    entities = backend.data;
                    count = backend.count ?? backend.data.length;
                } else if (Array.isArray(backend?.data?.data)) {
                    entities = backend.data.data;
                    count = backend.data.count ?? backend.data.data.length;
                } else if (Array.isArray(backend?.data?.entities)) {
                    entities = backend.data.entities;
                    count = entities ? entities.length : 0;
                } else if (Array.isArray(backend?.entities)) {
                    entities = backend.entities;
                    count = entities ? entities.length : 0;
                }

                return {
                    success: true,
                    message: response.message || 'Progress entities retrieved successfully',
                    data: entities ?? [],
                    count: count ?? (entities ? entities.length : 0),
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to fetch progress entities');
            }
        } catch (error: any) {
            console.error('Error fetching progress entities:', error.message);
            return createSystemAdminGetAllErrorResponse(error, 'Failed to fetch progress entities');
        }
    }
};

// =====================================================
//             SYSTEM ADMIN PROGRESS ITEM API
// =====================================================

export const systemAdminProgressItemApi = {

    async getProgressItems(): Promise<GetAllProgressItemsResponse> {
        try {
            console.log('📤 System Admin fetching all progress items:', {
                url: '/api/admin/progress'
            });

            const response = await apiClient.request('/api/admin/progress', {
                method: 'GET',
                requireAuth: true,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message,
                count: response.data?.count || 0
            });

            if (response.success && response.data) {
                // Handle the response structure
                const progressItems = response.data.data || response.data;
                const count = response.data.count || (Array.isArray(progressItems) ? progressItems.length : 0);

                return {
                    success: true,
                    message: response.message || 'Progress items retrieved successfully',
                    data: Array.isArray(progressItems) ? progressItems : [],
                    count: count,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to fetch progress items');
            }
        } catch (error: any) {
            console.error('Error fetching progress items:', error.message);
            return createSystemAdminGetAllProgressItemsErrorResponse(error, 'Failed to fetch progress items');
        }
    }
};







   /************************************************************************************************************* 
   ************************************************************************************************************** 
   ***************                                                                              *****************
   ***************                           OPERATIONS ADMIN API                               *****************
   ***************                                                                              *****************
   **************************************************************************************************************
   *************************************************************************************************************/

// =====================================================
//             OPERATIONS ADMIN PROGRESS ENTITY API
// =====================================================

export const operationsAdminProgressEntityApi = {

    async createProgressEntity(progressData: CreateProgressEntityRequest): Promise<CreateProgressEntityResponse> {
        try {
            console.log('📤 Creating progress entity:', {
                cohort_id: progressData.cohort_id,
                progress_type: progressData.progress_type,
                assigned_to_id: progressData.assigned_to_id,
                url: '/api/admin/tracking/progress'
            });

            const response = await apiClient.request('/api/admin/tracking/progress', {
                method: 'POST',
                requireAuth: true,
                body: progressData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress entity created successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to create progress entity');
            }
        } catch (error: any) {
            console.error('Error creating progress entity:', error.message);
            return createErrorResponse(error, 'Failed to create progress entity');
        }
    },


    async updateProgressEntity(
        id: number,
        progressData: UpdateProgressEntityRequest
    ): Promise<UpdateProgressEntityResponse> {
        try {
            console.log('📤 Updating progress entity:', {
                id,
                entity_name: progressData.entity_name,
                status: progressData.status,
                performance: progressData.performance,
                progress_type: progressData.progress_type,
                url: `/api/admin/tracking/progress/${id}`
            });

            const response = await apiClient.request(`/api/admin/tracking/progress/${id}`, {
                method: 'PATCH',
                requireAuth: true,
                body: progressData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress entity updated successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to update progress entity');
            }
        } catch (error: any) {
            console.error('Error updating progress entity:', error.message);
            return createUpdateErrorResponse(error, 'Failed to update progress entity');
        }
    },


    async getProgressEntities(): Promise<GetAllProgressEntitiesResponse> {
        try {
            const response = await apiClient.request('/api/admin/tracking/progress', {
                method: 'GET',
                requireAuth: true,
            });

            if (response.success && response.data) {
                // Handle the response structure
                const progressEntities = response.data.data || response.data;
                const count = response.data.count || (Array.isArray(progressEntities) ? progressEntities.length : 0);

                return {
                    success: true,
                    message: response.message || 'Progress entities retrieved successfully',
                    data: Array.isArray(progressEntities) ? progressEntities : [],
                    count: count,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to fetch progress entities');
            }
        } catch (error: any) {
            console.error('Error fetching progress entities:', error.message);
            return createGetAllErrorResponse(error, 'Failed to fetch progress entities');
        }
    },


    async archiveProgressEntities(entityIds: number[]): Promise<ManageProgressEntitiesResponse> {
        return this.manageProgressEntities(entityIds, 'archive');
    },


    async unarchiveProgressEntities(entityIds: number[]): Promise<ManageProgressEntitiesResponse> {
        return this.manageProgressEntities(entityIds, 'unarchive');
    },


    async deleteProgressEntities(entityIds: number[]): Promise<ManageProgressEntitiesResponse> {
        return this.manageProgressEntities(entityIds, 'delete');
    },


    async manageProgressEntities(
        entityIds: number[],
        action: 'archive' | 'unarchive' | 'delete'
    ): Promise<ManageProgressEntitiesResponse> {
        try {
            console.log(`📤 Managing progress entities (${action}):`, {
                entityIds,
                entityCount: entityIds.length,
                url: '/api/admin/manage/entities'
            });

            const requestBody: ManageProgressEntitiesRequest = {
                entity_ids: entityIds,
                action
            };

            const response = await apiClient.request('/api/admin/manage/entities', {
                method: 'PATCH',
                requireAuth: true,
                body: requestBody,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || `Progress entities ${action}d successfully`,
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || `Failed to ${action} progress entities`);
            }
        } catch (error: any) {
            console.error(`Error ${action}ing progress entities:`, error.message);
            return createManageErrorResponse(error, `Failed to ${action} progress entities`);
        }
    }
};

// =====================================================
//             OPERATIONS ADMIN PROGRESS ITEM API
// =====================================================

export const operationsAdminProgressItemApi = {

    async createProgressItem(progressItemData: CreateProgressItemRequest): Promise<CreateProgressItemResponse> {
        try {
            console.log('📤 Creating progress item:', {
                entity_id: progressItemData.entity_id,
                phase_name: progressItemData.phase_name,
                status: progressItemData.status,
                url: '/api/admin/progress'
            });

            const response = await apiClient.request('/api/admin/progress', {
                method: 'POST',
                requireAuth: true,
                body: progressItemData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item created successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to create progress item');
            }
        } catch (error: any) {
            console.error('Error creating progress item:', error.message);
            return createProgressItemErrorResponse(error, 'Failed to create progress item');
        }
    },


    async updateProgressItem(
        id: number,
        progressItemData: UpdateProgressItemRequest
    ): Promise<UpdateProgressItemResponse> {
        try {
            console.log('📤 Updating progress item:', {
                id,
                phase_name: progressItemData.phase_name,
                student_status: progressItemData.student_status,
                verified_status: progressItemData.verified_status,
                url: `/api/admin/progress/${id}`
            });

            const response = await apiClient.request(`/api/admin/progress/${id}`, {
                method: 'PATCH',
                requireAuth: true,
                body: progressItemData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item updated successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to update progress item');
            }
        } catch (error: any) {
            console.error('Error updating progress item:', error.message);
            return createUpdateProgressItemErrorResponse(error, 'Failed to update progress item');
        }
    },


    async getProgressItems(): Promise<GetAllProgressItemsResponse> {
        try {
            console.log('📤 Fetching all progress items:', {
                url: '/api/admin/progress'
            });

            const response = await apiClient.request('/api/admin/progress', {
                method: 'GET',
                requireAuth: true,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message,
                count: response.data?.count || 0
            });

            if (response.success && response.data) {
                // Handle the response structure
                const progressItems = response.data.data || response.data;
                const count = response.data.count || (Array.isArray(progressItems) ? progressItems.length : 0);

                return {
                    success: true,
                    message: response.message || 'Progress items retrieved successfully',
                    data: Array.isArray(progressItems) ? progressItems : [],
                    count: count,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to fetch progress items');
            }
        } catch (error: any) {
            console.error('Error fetching progress items:', error.message);
            return createGetAllProgressItemsErrorResponse(error, 'Failed to fetch progress items');
        }
    },


    async archiveProgressItems(itemIds: number[]): Promise<ManageProgressItemsResponse> {
        return this.manageProgressItems(itemIds, 'archive');
    },


    async unarchiveProgressItems(itemIds: number[]): Promise<ManageProgressItemsResponse> {
        return this.manageProgressItems(itemIds, 'unarchive');
    },


    async deleteProgressItems(itemIds: number[]): Promise<ManageProgressItemsResponse> {
        return this.manageProgressItems(itemIds, 'delete');
    },


    async manageProgressItems(
        itemIds: number[],
        action: 'archive' | 'unarchive' | 'delete'
    ): Promise<ManageProgressItemsResponse> {
        try {
            console.log(`📤 Managing progress items (${action}):`, {
                itemIds,
                itemCount: itemIds.length,
                url: '/api/admin/manage/entities'
            });

            const requestBody: ManageProgressItemsRequest = {
                item_ids: itemIds,
                action
            };

            const response = await apiClient.request('/api/admin/manage/entities', {
                method: 'PATCH',
                requireAuth: true,
                body: requestBody,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || `Progress items ${action}d successfully`,
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || `Failed to ${action} progress items`);
            }
        } catch (error: any) {
            console.error(`Error ${action}ing progress items:`, error.message);
            return createManageProgressItemsErrorResponse(error, `Failed to ${action} progress items`);
        }
    }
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

export const supervisorProgressEntityApi = {

    async getProgressEntities(): Promise<GetAllProgressEntitiesResponse> {
        try {
            console.log('📤 Supervisor fetching all progress entities:', {
                url: '/api/supervisor/tracking/progress'
            });

            const response = await apiClient.request('/api/supervisor/tracking/progress', {
                method: 'GET',
                requireAuth: true,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message,
                count: response.data?.count || 0
            });

            if (response.success && response.data) {
                // Handle the response structure
                const progressEntities = response.data.data || response.data;
                const count = response.data.count || (Array.isArray(progressEntities) ? progressEntities.length : 0);

                return {
                    success: true,
                    message: response.message || 'Progress entities retrieved successfully',
                    data: Array.isArray(progressEntities) ? progressEntities : [],
                    count: count,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to fetch progress entities');
            }
        } catch (error: any) {
            console.error('Error fetching progress entities:', error.message);
            return createSupervisorGetAllErrorResponse(error, 'Failed to fetch progress entities');
        }
    }
};

// =====================================================
//             SUPERVISOR PROGRESS ITEM API
// =====================================================

export const supervisorProgressItemApi = {

    async createProgressItem(progressItemData: CreateProgressItemRequest): Promise<CreateProgressItemResponse> {
        try {
            console.log('📤 Supervisor creating progress item:', {
                entity_id: progressItemData.entity_id,
                phase_name: progressItemData.phase_name,
                status: progressItemData.status,
                url: '/api/supervisor/progress'
            });

            const response = await apiClient.request('/api/supervisor/progress', {
                method: 'POST',
                requireAuth: true,
                body: progressItemData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item created successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to create progress item');
            }
        } catch (error: any) {
            console.error('Error creating progress item:', error.message);
            return createSupervisorCreateProgressItemErrorResponse(error, 'Failed to create progress item');
        }
    },

    async getProgressItems(): Promise<GetAllProgressItemsResponse> {
        try {
            console.log('📤 Supervisor fetching all progress items:', {
                url: '/api/supervisor/progress'
            });

            const response = await apiClient.request('/api/supervisor/progress', {
                method: 'GET',
                requireAuth: true,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message,
                count: response.data?.count || 0
            });

            if (response.success && response.data) {
                // Handle the response structure
                const progressItems = response.data.data || response.data;
                const count = response.data.count || (Array.isArray(progressItems) ? progressItems.length : 0);

                return {
                    success: true,
                    message: response.message || 'Progress items retrieved successfully',
                    data: Array.isArray(progressItems) ? progressItems : [],
                    count: count,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to fetch progress items');
            }
        } catch (error: any) {
            console.error('Error fetching progress items:', error.message);
            return createSupervisorGetAllProgressItemsErrorResponse(error, 'Failed to fetch progress items');
        }
    },

    async manageProgressItems(
        itemIds: number[],
        action: 'archive' | 'unarchive' | 'delete'
    ): Promise<ManageProgressItemsResponse> {
        try {
            console.log(`📦 Supervisor managing progress items: ${action}`, itemIds);
            const requestBody = { item_ids: itemIds, action: action };
            const response = await apiClient.request('/api/supervisor/tracking/progress', {
                method: 'DELETE',
                requireAuth: true,
                body: requestBody,
            });
            if (response.success) {
                return {
                    success: true,
                    message: response.message || `Action '${action}' performed on selected items successfully`,
                    status: response.status || 200
                };
            }
            return {
                success: false,
                message: response.message || `Failed to ${action} items`,
                status: response.status || 500
            };
        } catch (error: any) {
            console.error(`❌ Error managing progress items (${action}):`, error);
            return {
                success: false,
                message: error.message || `Failed to ${action} items`,
                status: 500
            };
        }
    },

    async updateProgressItem(
        id: number,
        progressItemData: UpdateProgressItemRequest
    ): Promise<UpdateProgressItemResponse> {
        try {
            console.log('📤 Supervisor updating progress item:', {
                id,
                phase_name: progressItemData.phase_name,
                student_status: progressItemData.student_status,
                verified_status: progressItemData.verified_status,
                url: `/api/supervisor/progress/${id}`
            });

            const response = await apiClient.request(`/api/supervisor/progress/${id}`, {
                method: 'PATCH',
                requireAuth: true,
                body: progressItemData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item updated successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to update progress item');
            }
        } catch (error: any) {
            console.error('Error updating progress item:', error.message);
            return createSupervisorUpdateProgressItemErrorResponse(error, 'Failed to update progress item');
        }
    }
};





   /*************************************************************************************************************
   **************************************************************************************************************
   ***************                                                                              ***************** 
   ***************                                 MENTOR API                                   *****************
   ***************                                                                              *****************
   ************************************************************************************************************** 
   *************************************************************************************************************/

// =====================================================
//             MENTOR PROGRESS ENTITY API
// =====================================================

export const mentorProgressEntityApi = {

    async getProgressEntities(): Promise<GetAllProgressEntitiesResponse> {
        try {
            console.log('📤 Mentor fetching all progress entities:', {
                url: '/api/mentor/tracking/progress'
            });

            const response = await apiClient.request('/api/mentor/tracking/progress', {
                method: 'GET',
                requireAuth: true,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message,
                count: response.data?.count || 0
            });

            if (response.success && response.data) {
                // Handle the response structure
                const progressEntities = response.data.data || response.data;
                const count = response.data.count || (Array.isArray(progressEntities) ? progressEntities.length : 0);

                return {
                    success: true,
                    message: response.message || 'Progress entities retrieved successfully',
                    data: Array.isArray(progressEntities) ? progressEntities : [],
                    count: count,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to fetch progress entities');
            }
        } catch (error: any) {
            console.error('Error fetching progress entities:', error.message);
            return createMentorGetAllErrorResponse(error, 'Failed to fetch progress entities');
        }
    }
};

// =====================================================
//             MENTOR PROGRESS ITEM API
// =====================================================

export const mentorProgressItemApi = {

    async createProgressItem(progressItemData: CreateProgressItemRequest): Promise<CreateProgressItemResponse> {
        try {
            console.log('📤 Mentor creating progress item:', {
                entity_id: progressItemData.entity_id,
                phase_name: progressItemData.phase_name,
                status: progressItemData.status,
                url: '/api/mentor/tracking/progress'
            });

            const response = await apiClient.request('/api/mentor/tracking/progress', {
                method: 'POST',
                requireAuth: true,
                body: progressItemData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item created successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to create progress item');
            }
        } catch (error: any) {
            console.error('Error creating progress item:', error.message);
            return createMentorCreateProgressItemErrorResponse(error, 'Failed to create progress item');
        }
    },

    async getProgressItems(): Promise<GetAllProgressItemsResponse> {
        try {
            console.log('📤 Mentor fetching all progress items:', {
                url: '/api/mentor/progress'
            });

            const response = await apiClient.request('/api/mentor/progress', {
                method: 'GET',
                requireAuth: true,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message,
                count: response.data?.count || 0
            });

            if (response.success && response.data) {
                // Handle the response structure
                const progressItems = response.data.data || response.data;
                const count = response.data.count || (Array.isArray(progressItems) ? progressItems.length : 0);

                return {
                    success: true,
                    message: response.message || 'Progress items retrieved successfully',
                    data: Array.isArray(progressItems) ? progressItems : [],
                    count: count,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to fetch progress items');
            }
        } catch (error: any) {
            console.error('Error fetching progress items:', error.message);
            return createMentorGetAllProgressItemsErrorResponse(error, 'Failed to fetch progress items');
        }
    },

    async updateProgressItem(
        id: number,
        progressItemData: UpdateProgressItemRequest
    ): Promise<UpdateProgressItemResponse> {
        try {
            console.log('📤 Mentor updating progress item:', {
                id,
                phase_name: progressItemData.phase_name,
                student_status: progressItemData.student_status,
                verified_status: progressItemData.verified_status,
                url: `/api/mentor/progress/${id}`
            });

            const response = await apiClient.request(`/api/mentor/progress/${id}`, {
                method: 'PATCH',
                requireAuth: true,
                body: progressItemData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item updated successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to update progress item');
            }
        } catch (error: any) {
            console.error('Error updating progress item:', error.message);
            return createMentorUpdateProgressItemErrorResponse(error, 'Failed to update progress item');
        }
    },

    /**
     * GET /api/mentor/team/progress - Get team progress items for mentor
     * @returns Promise with team progress items
     */
    async getTeamProgressItems(): Promise<GetAllProgressItemsResponse> {
        try {
            console.log('📤 Mentor fetching team progress items:', {
                url: '/api/mentor/team/progress'
            });

            const response = await apiClient.request('/api/mentor/team/progress', {
                method: 'GET',
                requireAuth: true,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message,
                count: response.data?.count || 0
            });

            if (response.success && response.data) {
                // Handle the response structure
                const progressItems = response.data.data || response.data;
                const count = response.data.count || (Array.isArray(progressItems) ? progressItems.length : 0);

                return {
                    success: true,
                    message: response.message || 'Team progress items retrieved successfully',
                    data: Array.isArray(progressItems) ? progressItems : [],
                    count: count,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to fetch team progress items');
            }
        } catch (error: any) {
            console.error('Error fetching team progress items:', error.message);
            return createMentorGetAllProgressItemsErrorResponse(error, 'Failed to fetch team progress items');
        }
    }
};






   /*************************************************************************************************************
   **************************************************************************************************************
   ***************                                                                              ***************** 
   ***************                                STUDENT API                                   *****************
   ***************                                                                              *****************
   ************************************************************************************************************** 
   *************************************************************************************************************/

// =====================================================
//             STUDENT PROGRESS ENTITY API
// =====================================================

export const studentProgressEntityApi = {

    async getProgressEntities(options?: GetStudentProgressEntitiesOptions): Promise<GetAllProgressEntitiesResponse> {
        try {
            const params = new URLSearchParams();
            if (options?.cohort_id !== undefined) params.append('cohort_id', options.cohort_id.toString());
            if (options?.entity_type) params.append('entity_type', options.entity_type);

            const tryEndpoints = [
                `/api/student/progress/entities${params.toString() ? `?${params.toString()}` : ''}`,
                `/api/student/progress${params.toString() ? `?${params.toString()}` : ''}`,
                `/api/student/tracking/progress${params.toString() ? `?${params.toString()}` : ''}`
            ];

            let lastMessage: string | undefined;
            for (const endpoint of tryEndpoints) {
                console.log('📤 Student fetching progress entities:', { url: endpoint, options });
                const response = await apiClient.request(endpoint, {
                    method: 'GET',
                    requireAuth: true,
                });

                console.log('📥 Response:', {
                    success: response.success,
                    status: response.status,
                    message: response.message
                });

                if (response.success && response.data) {
                    const backend = response.data;
                    let entities: any[] | undefined;
                    let count: number | undefined = backend.count;

                    if (Array.isArray(backend)) {
                        entities = backend;
                        count = backend.length;
                    } else if (Array.isArray(backend?.data)) {
                        entities = backend.data;
                        count = backend.count ?? backend.data.length;
                    } else if (Array.isArray(backend?.data?.data)) {
                        entities = backend.data.data;
                        count = backend.data.count ?? backend.data.data.length;
                    } else if (Array.isArray(backend?.data?.entities)) {
                        entities = backend.data.entities;
                        count = entities ? entities.length : 0;
                    } else if (Array.isArray(backend?.entities)) {
                        entities = backend.entities;
                        count = entities ? entities.length : 0;
                    }

                    return {
                        success: true,
                        message: response.message || 'Progress entities retrieved successfully',
                        data: entities ?? [],
                        count: count ?? (entities ? entities.length : 0),
                        status: response.status
                    };
                }

                lastMessage = response.message || 'Failed to fetch progress entities';
            }

            throw new Error(lastMessage || 'Failed to fetch progress entities');
        } catch (error: any) {
            console.error('Error fetching progress entities:', error.message);
            return createStudentGetAllErrorResponse(error, 'Failed to fetch progress entities');
        }
    }
};

// =====================================================
//             STUDENT PROGRESS ITEM API
// =====================================================

export const studentProgressItemApi = {

    async createProgressItem(progressItemData: CreateProgressItemRequest): Promise<CreateProgressItemResponse> {
        try {
            console.log('📤 Student creating progress item:', {
                entity_id: progressItemData.entity_id,
                phase_name: progressItemData.phase_name,
                status: progressItemData.status,
                url: '/api/student/tracking/progress'
            });

            const response = await apiClient.request('/api/student/tracking/progress', {
                method: 'POST',
                requireAuth: true,
                body: progressItemData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item created successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to create progress item');
            }
        } catch (error: any) {
            console.error('Error creating progress item:', error.message);
            return createStudentCreateProgressItemErrorResponse(error, 'Failed to create progress item');
        }
    },

    async updateProgressItem(
        id: number,
        progressItemData: UpdateProgressItemRequest
    ): Promise<UpdateProgressItemResponse> {
        try {
            console.log('📤 Student updating progress item:', {
                id,
                phase_name: progressItemData.phase_name,
                student_status: progressItemData.student_status,
                verified_status: progressItemData.verified_status,
                url: `/api/student/progress/${id}`
            });

            const response = await apiClient.request(`/api/student/progress/${id}`, {
                method: 'PATCH',
                requireAuth: true,
                body: progressItemData,
            });

            console.log(`📥 Response:`, {
                success: response.success,
                status: response.status,
                message: response.message
            });

            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item updated successfully',
                    data: response.data,
                    status: response.status
                };
            } else {
                throw new Error(response.message || 'Failed to update progress item');
            }
        } catch (error: any) {
            console.error('Error updating progress item:', error.message);
            return createStudentUpdateProgressItemErrorResponse(error, 'Failed to update progress item');
        }
    },

    async manageProgressItems(
        itemIds: number[],
        action: 'archive' | 'unarchive' | 'delete'
    ): Promise<ManageProgressItemsResponse> {
        try {
            console.log(`📦 Student managing progress items: ${action}`, itemIds);
            const requestBody = { item_ids: itemIds, action: action };
            const response = await apiClient.request('/api/student/tracking/progress', {
                method: 'DELETE',
                requireAuth: true,
                body: requestBody,
            });
            if (response.success) {
                return {
                    success: true,
                    message: response.message || `Action '${action}' performed on selected items successfully`,
                    status: response.status || 200
                };
            }
            return {
                success: false,
                message: response.message || `Failed to ${action} items`,
                status: response.status || 500
            };
        } catch (error: any) {
            console.error(`❌ Error managing progress items (${action}):`, error);
            return {
                success: false,
                message: error.message || `Failed to ${action} items`,
                status: 500
            };
        }
    },

    async updateProgressItemPut(id: number | string, body: StudentUpdateProgressItemRequest): Promise<UpdateProgressItemResponse> {
        try {
            const url = `/api/student/progress/${id}`;
            console.log('📤 Student updating progress item (PUT):', { id, url, body });
            const response = await apiClient.request(url, {
                method: 'PUT',
                requireAuth: true,
                body,
            });
            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item updated successfully',
                    data: response.data,
                    status: response.status,
                };
            } else {
                throw new Error(response.message || 'Failed to update progress item');
            }
        } catch (error: any) {
            console.error('Error updating progress item (PUT):', error.message);
            return createStudentUpdateProgressItemErrorResponse(error, 'Failed to update progress item');
        }
    },

    async getProgressEntitiesWithItems(options?: GetStudentProgressItemsOptions): Promise<StudentProgressEntitiesResponse> {
        try {
            const params = new URLSearchParams();
            if (options?.cohort_id !== undefined) params.append('cohort_id', options.cohort_id.toString());
            if (options?.page !== undefined) params.append('page', options.page.toString());
            if (options?.limit !== undefined) params.append('limit', options.limit.toString());

            const endpoint = `/api/student/tracking/progress${params.toString() ? `?${params.toString()}` : ''}`;
            const response = await apiClient.request(endpoint, { method: 'GET', requireAuth: true });

            if (response.success && response.data) {
                const backend = response.data;
                let entities: any[] | undefined;
                let count: number | undefined = backend.count;

                if (Array.isArray(backend)) {
                    entities = backend;
                    count = backend.length;
                } else if (Array.isArray(backend?.data?.entities)) {
                    entities = backend.data.entities;
                    count = backend.data.count ?? (entities ? entities.length : 0);
                } else if (Array.isArray(backend?.entities)) {
                    entities = backend.entities;
                    count = entities ? entities.length : 0;
                } else if (Array.isArray(backend?.data)) {
                    entities = backend.data;
                    count = backend.count ?? backend.data.length;
                }

                return {
                    success: true,
                    message: response.message || 'Fetched progress entities successfully',
                    data: entities ?? [],
                    count,
                    status: response.status,
                };
            }

            throw new Error(response.message || 'Failed to fetch progress entities');
        } catch (error: any) {
            console.error('Error fetching student progress entities with items:', error.message);
            return {
                success: false,
                message: error.message || 'Failed to fetch progress entities',
                data: [],
                status: 500,
            };
        }
    }
};

export const studentTeamProgressItemApi = {
    async createTeamProgressItem(data: CreateTeamProgressItemRequest): Promise<CreateProgressItemResponse> {
        try {
            const response = await apiClient.request('/api/student/team/progress', {
                method: 'POST',
                requireAuth: true,
                body: data,
            });
            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Team progress item created successfully',
                    data: response.data,
                    status: response.status,
                };
            } else {
                throw new Error(response.message || 'Failed to create team progress item');
            }
        } catch (error: any) {
            console.error('Error creating team progress item:', error.message);
            return createStudentCreateProgressItemErrorResponse(error, 'Failed to create team progress item');
        }
    },
    async updateTeamProgressItemPut(id: number | string, body: StudentUpdateTeamProgressItemRequest): Promise<UpdateProgressItemResponse> {
        try {
            const url = `/api/student/team/progress/${id}`;
            const response = await apiClient.request(url, {
                method: 'PUT',
                requireAuth: true,
                body,
            });
            if (response.success) {
                return {
                    success: true,
                    message: response.message || 'Progress item updated successfully',
                    data: response.data,
                    status: response.status,
                };
            } else {
                throw new Error(response.message || 'Failed to update team progress item');
            }
        } catch (error: any) {
            console.error('Error updating team progress item (PUT):', error.message);
            return createStudentUpdateProgressItemErrorResponse(error, 'Failed to update team progress item');
        }
    },
    async getTeamProgressEntities(options?: GetStudentTeamProgressOptions): Promise<StudentProgressEntitiesResponse> {
        try {
            const params = new URLSearchParams();
            if (options?.cohort_id !== undefined) params.append('cohort_id', options.cohort_id.toString());
            if (options?.page !== undefined) params.append('page', options.page.toString());
            if (options?.limit !== undefined) params.append('limit', options.limit.toString());

            const endpoint = `/api/student/team/progress${params.toString() ? `?${params.toString()}` : ''}`;
            const response = await apiClient.request(endpoint, { method: 'GET', requireAuth: true });
            if (response.success && response.data) {
                const backend = response.data;
                let entities: any[] | undefined;
                let count: number | undefined = backend.count;
                if (Array.isArray(backend?.data?.entities)) {
                    entities = backend.data.entities;
                    count = backend.data.count ?? (entities ? entities.length : 0);
                } else if (Array.isArray(backend?.entities)) {
                    entities = backend.entities;
                    count = entities ? entities.length : 0;
                } else if (Array.isArray(backend?.data)) {
                    entities = backend.data;
                    count = backend.count ?? (entities ? entities.length : 0);
                }
                return {
                    success: true,
                    message: response.message || 'Fetched team progress entities successfully',
                    data: entities ?? [],
                    count,
                    status: response.status,
                };
            }
            throw new Error(response.message || 'Failed to fetch team progress entities');
        } catch (error: any) {
            console.error('Error fetching student team progress entities:', error.message);
            return { success: false, message: error.message || 'Failed', data: [], status: 500 } as StudentProgressEntitiesResponse;
        }
    }
};