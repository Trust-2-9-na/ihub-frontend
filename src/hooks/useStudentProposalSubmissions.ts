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
      console.log('🔄 Hook: Fetching proposals from API with filters:', filters);
      
      const response = await studentProposalApi.getProposals(filters);
      console.log('📥 Hook: API response:', response);
      console.log('📥 Hook: Response success:', response.success);
      console.log('📥 Hook: Response data:', response.data);
      console.log('📥 Hook: Response data length:', response.data?.length);
      
      if (response.success && response.data) {
        console.log('✅ Hook: Proposals loaded successfully:', response.data);
        setProposals(response.data);
      } else {
        console.error('❌ Hook: API returned error:', response.message);
        setError(response.message || 'Failed to load proposals');
        setProposals([]);
      }
    } catch (err) {
      console.error('❌ Hook: Error fetching proposals:', err);
      setError(err instanceof Error ? err.message : 'Failed to load proposals');
      setProposals([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const submitProposal = useCallback(async (data: CreateProposalSubmissionRequest, documentFile?: File | null): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Submitting proposal via API:', data, documentFile ? 'with file' : 'without file');
      
      const response = await studentProposalApi.submitProposal(data, documentFile);
      
      if (response.success) {
        console.log('✅ Proposal submitted successfully:', response.data);
        // Refresh the proposals list to get the updated data
        await fetchProposals();
        return true;
      } else {
        console.error('❌ API returned error:', response.message);
        setError(response.message || 'Failed to submit proposal');
        return false;
      }
    } catch (err) {
      console.error('❌ Error submitting proposal:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit proposal');
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchProposals]);

  const updateProposal = useCallback(async (proposalId: string, data: UpdateProposalSubmissionRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Updating proposal via API:', proposalId, data);
      
      const response = await studentProposalApi.updateProposal(proposalId, data);
      
      if (response.success) {
        console.log('✅ Proposal updated successfully:', response.data);
        // Refresh the proposals list to get the updated data
        await fetchProposals();
        return true;
      } else {
        console.error('❌ API returned error:', response.message);
        setError(response.message || 'Failed to update proposal');
        return false;
      }
    } catch (err) {
      console.error('❌ Error updating proposal:', err);
      setError(err instanceof Error ? err.message : 'Failed to update proposal');
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchProposals]);

  const deleteProposal = useCallback(async (proposalId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🗑️ Deleting proposal via API:', proposalId);
      
      const response = await studentProposalApi.deleteProposal(proposalId);
      
      if (response.success) {
        console.log('✅ Proposal deleted successfully');
        // Refresh the proposals list to get the updated data
        await fetchProposals();
        return true;
      } else {
        console.error('❌ API returned error:', response.message);
        setError(response.message || 'Failed to delete proposal');
        return false;
      }
    } catch (err) {
      console.error('❌ Error deleting proposal:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete proposal');
      return false;
    } finally {
      setLoading(false);
    }
  }, [fetchProposals]);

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
