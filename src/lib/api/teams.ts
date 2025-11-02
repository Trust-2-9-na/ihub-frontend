/************************************************************************************************************* 
   ************************************************************************************************************** 
   ***************                                                                              *****************
   ***************                              SYSTEM ADMIN API                                *****************
   ***************                                                                              *****************
   **************************************************************************************************************
   *************************************************************************************************************/

/**
 * System Admin: Get all teams
 * 
 * @returns Promise with teams data including pagination info
 * 
 * Example:
 * ```typescript
 * const result = await systemAdminTeamApi.getTeams();
 * if (result.success && result.data) {
 *   console.log('Teams:', result.data.teams);
 *   console.log('Total teams:', result.data.total);
 * }
 * ```
 */
export const systemAdminTeamApi = {
  async getTeams(): Promise<TeamsApiResponse> {
    try {
      console.log('📤 Fetching teams (System Admin):', {
        url: '/api/admin/team'
      });
      
      const response = await apiClient.request('/api/admin/team', {
        method: 'GET',
        requireAuth: true,
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success && response.data) {
        // Backend response structure: { data: { data: [...], limit, page, total, ... }, status, status_code }
        const nestedData = response.data.data;
        
        // Extract teams array and pagination metadata
        const teams = Array.isArray(nestedData) 
          ? nestedData 
          : (Array.isArray(nestedData?.data) ? nestedData.data : []);
        
        // Extract pagination metadata from nestedData
        const paginationData = Array.isArray(nestedData) ? {} : nestedData;
        
        return {
          success: true,
          message: response.message || 'Teams fetched successfully',
          data: {
            teams: teams,
            limit: paginationData.limit || 10,
            page: paginationData.page || 1,
            total: paginationData.total || 0,
            total_members_all: paginationData.total_members_all || 0,
            total_unique_members: paginationData.total_unique_members || 0,
          },
          status: response.status
        };
      } else {
        throw new Error(response.message || 'Failed to fetch teams');
      }
    } catch (error: any) {
      console.error('Error fetching teams (System Admin):', error.message);
      // If admin endpoint doesn't exist, fall back to supervisor endpoint
      // System admins should have access to supervisor endpoints
      console.log('⚠️ Admin endpoint failed, falling back to supervisor teams API');
      try {
        return await supervisorTeamApi.getTeams();
      } catch (fallbackError: any) {
        return createGetTeamsErrorResponse(fallbackError, 'Failed to fetch teams');
      }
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

/**
 * Operations Admin: Get all teams
 * 
 * @returns Promise with teams data including pagination info
 * 
 * Example:
 * ```typescript
 * const result = await operationsAdminTeamApi.getTeams();
 * if (result.success && result.data) {
 *   console.log('Teams:', result.data.teams);
 *   console.log('Total teams:', result.data.total);
 * }
 * ```
 */
export const operationsAdminTeamApi = {
  async getTeams(): Promise<TeamsApiResponse> {
    try {
      console.log('📤 Fetching teams (Operations Admin):', {
        url: '/api/admin/team'
      });
      
      const response = await apiClient.request('/api/admin/team', {
        method: 'GET',
        requireAuth: true,
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success && response.data) {
        // Backend response structure: { data: { data: [...], limit, page, total, ... }, status, status_code }
        const nestedData = response.data.data;
        
        // Extract teams array and pagination metadata
        const teams = Array.isArray(nestedData) 
          ? nestedData 
          : (Array.isArray(nestedData?.data) ? nestedData.data : []);
        
        // Extract pagination metadata from nestedData
        const paginationData = Array.isArray(nestedData) ? {} : nestedData;
        
        return {
          success: true,
          message: response.message || 'Teams fetched successfully',
          data: {
            teams: teams,
            limit: paginationData.limit || 10,
            page: paginationData.page || 1,
            total: paginationData.total || 0,
            total_members_all: paginationData.total_members_all || 0,
            total_unique_members: paginationData.total_unique_members || 0,
          },
          status: response.status
        };
      } else {
        throw new Error(response.message || 'Failed to fetch teams');
      }
    } catch (error: any) {
      console.error('Error fetching teams (Operations Admin):', error.message);
      // If admin endpoint doesn't exist, fall back to supervisor endpoint
      // Operations admins should have access to supervisor endpoints
      console.log('⚠️ Admin endpoint failed, falling back to supervisor teams API');
      try {
        return await supervisorTeamApi.getTeams();
      } catch (fallbackError: any) {
        return createGetTeamsErrorResponse(fallbackError, 'Failed to fetch teams');
      }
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

import { apiClient } from './apiClient';

// =====================================================
//                    TYPE DEFINITIONS
// =====================================================

export interface TeamData {
  name: string;
  description: string;
  cohortRefID: number;
  linkedEntityID: number;
  leaderID: number;
  memberIDs: number[];
}

export interface CreateTeamRequest {
  name: string;
  description: string;
  cohortRefID: number;
  linkedEntityID: number;
  leaderID: number;
  memberIDs: number[];
}

export interface CreateTeamResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface UpdateTeamRequest {
  team_id: number;
  name: string;
  description: string;
  leader_id: number;
  member_ids: number[];
}

export interface UpdateTeamResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface TeamMember {
  user_id: number;
  first_name: string;
  last_name: string;
  role: string;
}

export interface LinkedEntity {
  id: number;
  entity_name: string;
  entity_type: string;
  status: string;
  cohort_id?: number; // Optional, as it may not always be present
}

export interface Team {
  team_id: number;
  name: string;
  description: string;
  cohort: string;
  members: TeamMember[];
  member_count: number;
  linked_entity: LinkedEntity;
  created_at: string;
  updated_at: string;
}

export interface TeamsApiResponse {
  success: boolean;
  message: string;
  data?: {
    limit: number;
    page: number;
    total: number;
    total_members_all: number;
    total_unique_members: number;
    teams: Team[];
  };
  status?: number;
}

export interface BulkTeamActionRequest {
  team_ids: number[];
  action: 'archive' | 'unarchive' | 'delete' | 'remove_members';
  member_ids?: number[]; // Required only for 'remove_members' action
}

export interface BulkTeamActionResponse {
  success: boolean;
  message: string;
  data?: any;
  status?: number;
}

export interface StudentTeamListResponse {
  success: boolean;
  message: string;
  data: { team_id: number; name: string; members?: { user_id: number; role: string }[] }[];
  status?: number;
}

// =====================================================
//                    HELPER FUNCTIONS
// =====================================================

const createErrorResponse = (error: unknown, defaultMessage: string): CreateTeamResponse => {
  console.error('❌ Team API Error:', error);
  
  return {
    success: false,
    message: error instanceof Error ? error.message : defaultMessage
  };
};

const createUpdateErrorResponse = (error: unknown, defaultMessage: string): UpdateTeamResponse => {
  console.error('❌ Team Update API Error:', error);
  
  return {
    success: false,
    message: error instanceof Error ? error.message : defaultMessage
  };
};

const createGetTeamsErrorResponse = (error: unknown, defaultMessage: string): TeamsApiResponse => {
  console.error('❌ Get Teams API Error:', error);
  
  return {
    success: false,
    message: error instanceof Error ? error.message : defaultMessage,
    data: {
      limit: 0,
      page: 0,
      total: 0,
      total_members_all: 0,
      total_unique_members: 0,
      teams: []
    }
  };
};

const createBulkActionErrorResponse = (error: unknown, defaultMessage: string): BulkTeamActionResponse => {
  console.error('❌ Bulk Team Action API Error:', error);
  
  return {
    success: false,
    message: error instanceof Error ? error.message : defaultMessage
  };
};

/**
 * Supervisor: Create a team
 * 
 * @param teamData - Team information including name, description, cohort, entity, leader, and members
 * @returns Promise with success status and response data
 * 
 * Example:
 * ```typescript
 * const result = await supervisorTeamApi.createTeam({
 *   name: "Team Alpha",
 *   description: "This team will work on the AI project.",
 *   cohortRefID: 101,
 *   linkedEntityID: 5001,
 *   leaderID: 2001,
 *   memberIDs: [2002, 2003]
 * });
 * ```
 */
export const supervisorTeamApi = {
  async createTeam(teamData: CreateTeamRequest): Promise<CreateTeamResponse> {
    try {
      console.log('📤 Creating team:', {
        name: teamData.name,
        cohortRefID: teamData.cohortRefID,
        linkedEntityID: teamData.linkedEntityID,
        leaderID: teamData.leaderID,
        memberCount: teamData.memberIDs?.length || 0,
        url: '/api/supervisor/team'
      });
      
      // Transform camelCase to snake_case for backend
      // Request format: {"name":"...","description":"...","cohort_ref_id":23,"linked_entity_id":0,"leader_id":8,"member_ids":[9]}
      const requestBody = {
        name: teamData.name,
        description: teamData.description,
        cohort_ref_id: teamData.cohortRefID,
        linked_entity_id: teamData.linkedEntityID || 0,
        leader_id: teamData.leaderID,
        member_ids: teamData.memberIDs
      };
      
      console.log('📤 Request body:', JSON.stringify(requestBody, null, 2));
      
      const response = await apiClient.request('/api/supervisor/team', {
        method: 'POST',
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
          message: response.message || 'Team created successfully',
          data: response.data
        };
      } else {
        throw new Error(response.message || 'Failed to create team');
      }
    } catch (error: any) {
      console.error('Error creating team:', error.message);
      return createErrorResponse(error, 'Failed to create team');
    }
  },

  /**
   * Supervisor: Update a team
   * 
   * @param teamData - Updated team information including team_id, name, description, leader_id, and member_ids
   * @returns Promise with success status and response data
   * 
   * Example:
   * ```typescript
   * const result = await supervisorTeamApi.updateTeam({
   *   team_id: 101,
   *   name: "Innovators Squad",
   *   description: "Team focused on building innovative solutions for the cohort project.",
   *   leader_id: 2001,
   *   member_ids: [2002, 2003]
   * });
   * ```
   */
  async updateTeam(teamData: UpdateTeamRequest): Promise<UpdateTeamResponse> {
    try {
      console.log('📤 Updating team:', {
        team_id: teamData.team_id,
        name: teamData.name,
        leader_id: teamData.leader_id,
        memberCount: teamData.member_ids?.length || 0,
        url: '/api/supervisor/team'
      });
      
      const response = await apiClient.request('/api/supervisor/team', {
        method: 'PUT',
        requireAuth: true,
        body: teamData,
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success) {
        return {
          success: true,
          message: response.message || 'Team updated successfully',
          data: response.data
        };
      } else {
        throw new Error(response.message || 'Failed to update team');
      }
    } catch (error: any) {
      console.error('Error updating team:', error.message);
      return createUpdateErrorResponse(error, 'Failed to update team');
    }
  },

  /**
   * Supervisor: Get all teams
   * 
   * @returns Promise with teams data including pagination info
   * 
   * Example:
   * ```typescript
   * const result = await supervisorTeamApi.getTeams();
   * if (result.success && result.data) {
   *   console.log('Teams:', result.data.teams);
   *   console.log('Total teams:', result.data.total);
   * }
   * ```
   */
  async getTeams(): Promise<TeamsApiResponse> {
    try {
      console.log('📤 Fetching teams:', {
        url: '/api/supervisor/team'
      });
      
      const response = await apiClient.request('/api/supervisor/team', {
        method: 'GET',
        requireAuth: true,
      });
      
      if (response.success && response.data) {
        // Backend response structure: { data: { data: [...], limit, page, total, ... }, status, status_code }
        // So response.data = { data: {...}, status: "Success", status_code: 200 }
        // And response.data.data = { data: [...], limit: 10, page: 1, total: 1, ... }
        const nestedData = response.data.data;
        
        // Extract teams array and pagination metadata
        const teams = Array.isArray(nestedData) 
          ? nestedData 
          : (Array.isArray(nestedData?.data) ? nestedData.data : []);
        
        // Extract pagination metadata from nestedData
        const paginationData = Array.isArray(nestedData) ? {} : nestedData;
        
        return {
          success: true,
          message: response.message || 'Teams fetched successfully',
          data: {
            teams: teams,
            limit: paginationData.limit || 10,
            page: paginationData.page || 1,
            total: paginationData.total || 0,
            total_members_all: paginationData.total_members_all || 0,
            total_unique_members: paginationData.total_unique_members || 0,
          },
          status: response.status
        };
      } else {
        throw new Error(response.message || 'Failed to fetch teams');
      }
    } catch (error: any) {
      console.error('Error fetching teams:', error.message);
      return createGetTeamsErrorResponse(error, 'Failed to fetch teams');
    }
  },

  /**
   * Supervisor: Get a team by ID
   * 
   * @param teamId - The ID of the team to fetch
   * @returns Promise with team data or empty result if not found
   * 
   * Example:
   * ```typescript
   * const result = await supervisorTeamApi.getTeamById(13);
   * if (result.success && result.data && result.data.teams.length > 0) {
   *   const team = result.data.teams[0];
   *   console.log('Team:', team.name);
   *   console.log('Members:', team.member_count);
   * }
   * ```
   */
  async getTeamById(teamId: number): Promise<TeamsApiResponse> {
    try {
      console.log('📤 Fetching team by ID:', {
        teamId,
        url: `/api/supervisor/team?team_id=${teamId}`
      });
      
      const response = await apiClient.request(`/api/supervisor/team?team_id=${teamId}`, {
        method: 'GET',
        requireAuth: true,
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success && response.data) {
        // Backend response structure: { data: { data: [...], limit, page, total, ... }, status, status_code }
        // So response.data = { data: {...}, status: "Success", status_code: 200 }
        // And response.data.data = { data: [...], limit: 10, page: 1, total: 1, ... }
        const nestedData = response.data.data;
        
        // Extract teams array and pagination metadata
        const teams = Array.isArray(nestedData) 
          ? nestedData 
          : (Array.isArray(nestedData?.data) ? nestedData.data : []);
        
        // Extract pagination metadata from nestedData
        const paginationData = Array.isArray(nestedData) ? {} : nestedData;
        
        return {
          success: true,
          message: response.message || 'Team fetched successfully',
          data: {
            teams: teams,
            limit: paginationData.limit || 10,
            page: paginationData.page || 1,
            total: paginationData.total || 0,
            total_members_all: paginationData.total_members_all || 0,
            total_unique_members: paginationData.total_unique_members || 0,
          },
          status: response.status
        };
      } else {
        throw new Error(response.message || 'Failed to fetch team');
      }
    } catch (error: any) {
      console.error('Error fetching team by ID:', error.message);
      return createGetTeamsErrorResponse(error, 'Failed to fetch team');
    }
  },

  /**
   * Supervisor: Delete a team
   * 
   * @param teamId - The ID of the team to delete
   * @returns Promise with success status and response message
   * 
   * Example:
   * ```typescript
   * const result = await supervisorTeamApi.deleteTeam(101);
   * if (result.success) {
   *   console.log('Team deleted successfully');
   * }
   * ```
   */
  async deleteTeam(teamId: number): Promise<{ success: boolean; message: string }> {
    try {
      console.log('📤 Deleting team:', {
        teamId,
        url: `/api/supervisor/team`
      });
      
      const response = await apiClient.request(`/api/supervisor/team`, {
        method: 'DELETE',
        requireAuth: true,
        body: { team_id: teamId },
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success) {
        return {
          success: true,
          message: response.message || 'Team deleted successfully'
        };
      } else {
        throw new Error(response.message || 'Failed to delete team');
      }
    } catch (error: any) {
      console.error('Error deleting team:', error.message);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to delete team'
      };
    }
  },

  /**
   * Supervisor: Archive teams
   * 
   * @param teamIds - Array of team IDs to archive
   * @returns Promise with success status and response message
   * 
   * Example:
   * ```typescript
   * const result = await supervisorTeamApi.archiveTeams([1001, 1002]);
   * if (result.success) {
   *   console.log('Teams archived successfully');
   * }
   * ```
   */
  async archiveTeams(teamIds: number[]): Promise<BulkTeamActionResponse> {
    try {
      console.log('📤 Archiving teams:', {
        teamIds,
        url: '/api/supervisor/team'
      });
      
      const response = await apiClient.request('/api/supervisor/team', {
        method: 'POST',
        requireAuth: true,
        body: {
          team_ids: teamIds,
          action: 'archive'
        },
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success) {
        return {
          success: true,
          message: response.message || 'Teams archived successfully',
          data: response.data,
          status: response.status
        };
      } else {
        throw new Error(response.message || 'Failed to archive teams');
      }
    } catch (error: any) {
      console.error('Error archiving teams:', error.message);
      return createBulkActionErrorResponse(error, 'Failed to archive teams');
    }
  },

  /**
   * Supervisor: Unarchive teams
   * 
   * @param teamIds - Array of team IDs to unarchive
   * @returns Promise with success status and response message
   * 
   * Example:
   * ```typescript
   * const result = await supervisorTeamApi.unarchiveTeams([1001]);
   * if (result.success) {
   *   console.log('Teams unarchived successfully');
   * }
   * ```
   */
  async unarchiveTeams(teamIds: number[]): Promise<BulkTeamActionResponse> {
    try {
      console.log('📤 Unarchiving teams:', {
        teamIds,
        url: '/api/supervisor/team'
      });
      
      const response = await apiClient.request('/api/supervisor/team', {
        method: 'POST',
        requireAuth: true,
        body: {
          team_ids: teamIds,
          action: 'unarchive'
        },
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success) {
        return {
          success: true,
          message: response.message || 'Teams unarchived successfully',
          data: response.data,
          status: response.status
        };
      } else {
        throw new Error(response.message || 'Failed to unarchive teams');
      }
    } catch (error: any) {
      console.error('Error unarchiving teams:', error.message);
      return createBulkActionErrorResponse(error, 'Failed to unarchive teams');
    }
  },

  /**
   * Supervisor: Delete teams permanently
   * Only deletes teams if created by or assigned to the supervisor
   * 
   * @param teamIds - Array of team IDs to delete
   * @returns Promise with success status and response message
   * 
   * Example:
   * ```typescript
   * const result = await supervisorTeamApi.deleteTeams([1003]);
   * if (result.success) {
   *   console.log('Teams deleted successfully');
   * }
   * ```
   */
  async deleteTeams(teamIds: number[]): Promise<BulkTeamActionResponse> {
    try {
      console.log('📤 Deleting teams:', {
        teamIds,
        url: '/api/supervisor/team'
      });
      
      const response = await apiClient.request('/api/supervisor/team', {
        method: 'POST',
        requireAuth: true,
        body: {
          team_ids: teamIds,
          action: 'delete'
        },
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success) {
        return {
          success: true,
          message: response.message || 'Teams deleted successfully',
          data: response.data,
          status: response.status
        };
      } else {
        throw new Error(response.message || 'Failed to delete teams');
      }
    } catch (error: any) {
      console.error('Error deleting teams:', error.message);
      return createBulkActionErrorResponse(error, 'Failed to delete teams');
    }
  },

  /**
   * Supervisor: Remove members from teams
   * Removes specified members from teams (excluding team leaders)
   * 
   * @param teamIds - Array of team IDs
   * @param memberIds - Array of member IDs to remove
   * @returns Promise with success status and response message
   * 
   * Example:
   * ```typescript
   * const result = await supervisorTeamApi.removeMembersFromTeams([1004], [201, 202]);
   * if (result.success) {
   *   console.log('Members removed successfully');
   * }
   * ```
   */
  async removeMembersFromTeams(teamIds: number[], memberIds: number[]): Promise<BulkTeamActionResponse> {
    try {
      if (!memberIds || memberIds.length === 0) {
        throw new Error('memberIds array is required and cannot be empty');
      }

      console.log('📤 Removing members from teams:', {
        teamIds,
        memberIds,
        url: '/api/supervisor/team'
      });
      
      const response = await apiClient.request('/api/supervisor/team', {
        method: 'POST',
        requireAuth: true,
        body: {
          team_ids: teamIds,
          action: 'remove_members',
          member_ids: memberIds
        },
      });
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success) {
        return {
          success: true,
          message: response.message || 'Members removed from teams successfully',
          data: response.data,
          status: response.status
        };
      } else {
        throw new Error(response.message || 'Failed to remove members from teams');
      }
    } catch (error: any) {
      console.error('Error removing members from teams:', error.message);
      return createBulkActionErrorResponse(error, 'Failed to remove members from teams');
    }
  }
};

export const studentTeamApi = {
  async getTeams(): Promise<StudentTeamListResponse> {
    try {
      const response = await apiClient.request('/api/student/team', {
        method: 'GET',
        requireAuth: true,
      });
      if (response.success) {
        const backend = response.data;
        // Backend may return { data: { data: [...] } } or { data: [...] }
        const inner = Array.isArray(backend?.data?.data) ? backend.data.data : (Array.isArray(backend?.data) ? backend.data : []);
        const teams = inner.map((t: any) => ({ 
          team_id: t.team_id ?? t.TeamID, 
          name: t.name ?? t.Name,
          members: Array.isArray(t.members ?? t.Members) ? (t.members ?? t.Members).map((m: any) => ({ user_id: m.user_id ?? m.UserID, role: m.role ?? m.Role })) : undefined
        })).filter((t: any) => t.team_id && t.name);
        return { success: true, message: response.message || 'Success', data: teams, status: response.status };
      }
      throw new Error(response.message || 'Failed to fetch teams');
    } catch (error: any) {
      return { success: false, message: error.message || 'Failed to fetch teams', data: [] };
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

// Mentor Team API - Get teams assigned to mentor
export const mentorTeamApi = {
  async getTeams(): Promise<{ success: boolean; data?: Team[]; message?: string; status?: number }> {
    try {
      console.log('📤 Mentor fetching teams:', {
        url: '/api/mentor/team'
      });

      const response = await apiClient.request('/api/mentor/team', {
        method: 'GET',
        requireAuth: true,
      });

      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });

      if (response.success && response.data) {
        // Handle different response structures
        let teams: Team[] = [];
        const nestedData = response.data.data || response.data;
        
        if (Array.isArray(nestedData)) {
          teams = nestedData;
        } else if (Array.isArray(nestedData?.teams)) {
          teams = nestedData.teams;
        } else if (Array.isArray(nestedData?.data)) {
          teams = nestedData.data;
        }

        return {
          success: true,
          data: teams,
          message: response.message || 'Teams retrieved successfully',
          status: response.status
        };
      }

      return {
        success: false,
        message: response.message || 'Failed to fetch teams',
        status: response.status || 500
      };

    } catch (error: any) {
      console.error('Error fetching mentor teams:', error.message);
      return createErrorResponse(error, 'Failed to fetch teams');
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
	//Student code goes here
	//Student code goes here