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
	//Operations admin code goes here
	//Operations admin code goes here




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
        leaderID: teamData.leaderID,
        memberCount: teamData.memberIDs?.length || 0,
        url: '/api/supervisor/team'
      });
      
      // Transform camelCase to snake_case for backend
      const requestBody = {
        name: teamData.name,
        description: teamData.description,
        cohort_ref_id: teamData.cohortRefID,
        linked_entity_id: teamData.linkedEntityID,
        leader_id: teamData.leaderID,
        member_ids: teamData.memberIDs
      };
      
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
        method: 'PATCH',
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
      
      console.log(`📥 Response:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      
      if (response.success && response.data) {
        // Handle nested response structure: { data: { data: { ... } } }
        const backendData = response.data.data || response.data;
        
        // Transform the nested data structure
        const teams = Array.isArray(backendData) ? backendData : (backendData.data || []);
        
        return {
          success: true,
          message: response.message || 'Teams fetched successfully',
          data: {
            teams: teams,
            limit: response.data.limit || 10,
            page: response.data.page || 1,
            total: response.data.total || 0,
            total_members_all: response.data.total_members_all || 0,
            total_unique_members: response.data.total_unique_members || 0,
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
        // Handle nested response structure: { data: { data: { ... } } }
        const backendData = response.data.data || response.data;
        
        // Transform the nested data structure
        const teams = Array.isArray(backendData) ? backendData : (backendData.data || []);
        
        return {
          success: true,
          message: response.message || 'Team fetched successfully',
          data: {
            teams: teams,
            limit: response.data.limit || 10,
            page: response.data.page || 1,
            total: response.data.total || 0,
            total_members_all: response.data.total_members_all || 0,
            total_unique_members: response.data.total_unique_members || 0,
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
  }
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