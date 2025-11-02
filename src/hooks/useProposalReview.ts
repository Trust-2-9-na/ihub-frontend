import { useState, useEffect, useCallback } from 'react';
import { supervisorProposalReviewApi } from '../lib/api/proposals';
import { 
  ProposalReview, 
  ProposalReviewFilters, 
  ReviewDecision, 
  ProposalReviewStats,
  WindowWithProposals 
} from '../types/proposalReview';

export const useProposalReview = (filters: ProposalReviewFilters = {}) => {
  const [windows, setWindows] = useState<WindowWithProposals[]>([]);
  const [proposals, setProposals] = useState<ProposalReview[]>([]);
  const [stats, setStats] = useState<ProposalReviewStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProposalsByWindows = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Fetching proposals by windows with filters:', filters);
      const response = await supervisorProposalReviewApi.getProposalsByWindows(filters);
      
      if (response.success && response.data) {
        console.log('✅ Proposals by windows fetched successfully:', response.data);
        setWindows(response.data);
        // Flatten all proposals for easy access
        const allProposals = response.data.flatMap(window => window.proposals);
        setProposals(allProposals);
      } else {
        console.error('❌ Failed to fetch proposals by windows:', response.message);
        setError(response.message || 'Failed to fetch proposals');
      }
    } catch (err) {
      console.error('❌ Error fetching proposals by windows:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while fetching proposals');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchProposalStats = useCallback(async () => {
    try {
      console.log('🔄 Fetching proposal stats');
      const response = await supervisorProposalReviewApi.getProposalStats();
      
      if (response.success && response.data) {
        console.log('✅ Proposal stats fetched successfully:', response.data);
        setStats(response.data);
      } else {
        console.error('❌ Failed to fetch proposal stats:', response.message);
      }
    } catch (err) {
      console.error('❌ Error fetching proposal stats:', err);
    }
  }, []);

  const reviewProposal = useCallback(async (proposalId: string, decision: ReviewDecision): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Reviewing proposal with decision:', decision);
      const response = await supervisorProposalReviewApi.reviewProposal(proposalId, decision);
      
      if (response.success && response.data) {
        console.log('✅ Proposal reviewed successfully:', response.data);
        
        // Update the proposal in the state
        setProposals(prev => prev.map(proposal => 
          proposal.proposalId === proposalId ? response.data! : proposal
        ));
        
        // Update the proposal in the windows state
        setWindows(prev => prev.map(window => ({
          ...window,
          proposals: window.proposals.map(proposal => 
            proposal.proposalId === proposalId ? response.data! : proposal
          ),
          stats: {
            ...window.stats,
            pending: window.proposals.filter(p => p.proposalId !== proposalId && p.status === 'pending').length + (response.data!.status === 'pending' ? 1 : 0),
            approved: window.proposals.filter(p => p.proposalId !== proposalId && p.status === 'approved').length + (response.data!.status === 'approved' ? 1 : 0),
            rejected: window.proposals.filter(p => p.proposalId !== proposalId && p.status === 'rejected').length + (response.data!.status === 'rejected' ? 1 : 0),
          }
        })));
        
        return true;
      } else {
        console.error('❌ Failed to review proposal:', response.message);
        setError(response.message || 'Failed to review proposal');
        return false;
      }
    } catch (err) {
      console.error('❌ Error reviewing proposal:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while reviewing the proposal');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshProposals = useCallback(() => {
    fetchProposalsByWindows();
    fetchProposalStats();
  }, [fetchProposalsByWindows, fetchProposalStats]);

  useEffect(() => {
    fetchProposalsByWindows();
    fetchProposalStats();
  }, [fetchProposalsByWindows, fetchProposalStats]);

  return {
    windows,
    proposals,
    stats,
    loading,
    error,
    reviewProposal,
    refreshProposals,
  };
};
