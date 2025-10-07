import { useState, useEffect, useCallback } from 'react';
import { studentProposalApi } from '../lib/api/proposals';
import { ProposalSubmission, ProposalFilters, CreateProposalSubmissionRequest, UpdateProposalSubmissionRequest } from '../types/proposal';

export const useStudentProposalSubmissions = (filters: ProposalFilters = {}) => {
  const [proposals, setProposals] = useState<ProposalSubmission[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProposals = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Fetching proposals with filters:', filters);
      const response = await studentProposalApi.getProposals(filters);
      
      if (response.success && response.data) {
        console.log('✅ Proposals fetched successfully:', response.data);
        setProposals(response.data);
      } else {
        console.error('❌ Failed to fetch proposals:', response.message);
        setError(response.message || 'Failed to fetch proposals');
      }
    } catch (err) {
      console.error('❌ Error fetching proposals:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while fetching proposals');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const submitProposal = useCallback(async (data: CreateProposalSubmissionRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Submitting proposal with data:', data);
      const response = await studentProposalApi.submitProposal(data);
      
      if (response.success && response.data) {
        console.log('✅ Proposal submitted successfully:', response.data);
        // Refresh proposals to get the full ProposalSubmission object
        await fetchProposals();
        return true;
      } else {
        console.error('❌ Failed to submit proposal:', response.message);
        setError(response.message || 'Failed to submit proposal');
        return false;
      }
    } catch (err) {
      console.error('❌ Error submitting proposal:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while submitting the proposal');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProposal = useCallback(async (proposalId: string, data: UpdateProposalSubmissionRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Updating proposal with data:', data);
      const response = await studentProposalApi.updateProposal(proposalId, data);
      
      if (response.success && response.data) {
        console.log('✅ Proposal updated successfully:', response.data);
        setProposals(prev => prev.map(proposal => 
          proposal.id === proposalId ? response.data! : proposal
        ));
        return true;
      } else {
        console.error('❌ Failed to update proposal:', response.message);
        setError(response.message || 'Failed to update proposal');
        return false;
      }
    } catch (err) {
      console.error('❌ Error updating proposal:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while updating the proposal');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteProposal = useCallback(async (proposalId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🗑️ Deleting proposal:', proposalId);
      const response = await studentProposalApi.deleteProposal(proposalId);
      
      if (response.success) {
        console.log('✅ Proposal deleted successfully');
        setProposals(prev => prev.filter(proposal => proposal.id !== proposalId));
        return true;
      } else {
        console.error('❌ Failed to delete proposal:', response.message);
        setError(response.message || 'Failed to delete proposal');
        return false;
      }
    } catch (err) {
      console.error('❌ Error deleting proposal:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while deleting the proposal');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshProposals = useCallback(() => {
    fetchProposals();
  }, [fetchProposals]);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  return {
    proposals,
    loading,
    error,
    submitProposal,
    updateProposal,
    deleteProposal,
    refreshProposals,
  };
};
