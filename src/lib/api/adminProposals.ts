import { apiClient } from './apiClient';
import { ProposalSubmission, ProposalApiResponse } from '../../types/proposal';

// Admin Proposal Management APIs
export const adminProposalApi = {
  // GET /api/admin/proposals - Get all proposals (admin)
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

  // DELETE /api/admin/proposals - Soft delete proposal (admin) - SEND TO TRASH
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

  // DELETE /api/admin/proposals/batch - Soft delete multiple proposals (admin) - SEND TO TRASH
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
  }
};
