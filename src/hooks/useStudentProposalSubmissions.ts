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
      console.log('🔄 Using dummy proposals data');
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Dummy data
      const dummyProposals: ProposalSubmission[] = [
        {
          id: '1',
          title: 'AI-Powered Learning Management System',
          subfield: 'Computer Science',
          department: 'Computer Science',
          category: 'Software Development',
          abstract: 'An intelligent learning management system that adapts to individual student learning patterns using machine learning algorithms.',
          status: 'draft',
          submittedAt: '',
          reviewedAt: undefined,
          reviewedBy: undefined,
          feedback: undefined,
          windowId: '1',
          windowTitle: 'Fall 2024 Research Proposals',
          studentId: 'STU001',
          studentName: 'John Doe',
          files: [],
          createdAt: '2024-09-01T10:00:00Z',
          updatedAt: '2024-09-01T10:00:00Z'
        },
        {
          id: '2',
          title: 'Sustainable Energy Solutions',
          subfield: 'Environmental Engineering',
          department: 'Engineering',
          category: 'Environmental Science',
          abstract: 'Development of renewable energy solutions for rural communities in developing countries.',
          status: 'pending',
          submittedAt: '2024-09-15T14:30:00Z',
          reviewedAt: undefined,
          reviewedBy: undefined,
          feedback: undefined,
          windowId: '1',
          windowTitle: 'Fall 2024 Research Proposals',
          studentId: 'STU001',
          studentName: 'John Doe',
          files: [],
          createdAt: '2024-09-10T09:00:00Z',
          updatedAt: '2024-09-15T14:30:00Z'
        },
        {
          id: '3',
          title: 'Mobile Health Monitoring App',
          subfield: 'Software Engineering',
          department: 'Computer Science',
          category: 'Mobile Development',
          abstract: 'A comprehensive mobile application for monitoring patient health metrics and providing real-time alerts to healthcare providers.',
          status: 'approved',
          submittedAt: '2024-09-05T11:20:00Z',
          reviewedAt: '2024-09-20T09:15:00Z',
          reviewedBy: 'Dr. Smith',
          feedback: 'Excellent proposal with clear methodology and realistic timeline.',
          windowId: '1',
          windowTitle: 'Fall 2024 Research Proposals',
          studentId: 'STU001',
          studentName: 'John Doe',
          files: [],
          createdAt: '2024-09-01T08:00:00Z',
          updatedAt: '2024-09-20T09:15:00Z'
        }
      ];
      
      // Apply filters
      let filteredProposals = dummyProposals;
      if (filters.status) {
        filteredProposals = filteredProposals.filter(p => p.status === filters.status);
      }
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        filteredProposals = filteredProposals.filter(p => 
          p.title.toLowerCase().includes(searchTerm) ||
          p.abstract.toLowerCase().includes(searchTerm) ||
          p.subfield.toLowerCase().includes(searchTerm)
        );
      }
      
      console.log('✅ Dummy proposals loaded:', filteredProposals);
      setProposals(filteredProposals);
    } catch (err) {
      console.error('❌ Error loading dummy proposals:', err);
      setError('Failed to load proposals');
      setProposals([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const submitProposal = useCallback(async (data: CreateProposalSubmissionRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Creating new proposal with dummy data:', data);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newProposal: ProposalSubmission = {
        id: Date.now().toString(),
        title: data.title,
        subfield: data.subfield || 'General',
        department: data.subfield || 'General',
        category: data.categories || 'General',
        abstract: data.abstract || '',
        status: 'draft',
        submittedAt: '',
        reviewedAt: undefined,
        reviewedBy: undefined,
        feedback: undefined,
        windowId: data.window_id?.toString() || '1',
        windowTitle: 'Fall 2024 Research Proposals',
        studentId: 'STU001',
        studentName: 'Current Student',
        files: data.document_url ? [{
          id: '1',
          name: 'proposal.pdf',
          url: data.document_url,
          size: 0,
          type: 'application/pdf',
          uploadedAt: new Date().toISOString()
        }] : [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      setProposals(prev => [newProposal, ...prev]);
      console.log('✅ Proposal created successfully:', newProposal);
      return true;
    } catch (err) {
      console.error('❌ Error creating proposal:', err);
      setError('Failed to create proposal');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProposal = useCallback(async (proposalId: string, data: UpdateProposalSubmissionRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Updating proposal with dummy data:', data);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setProposals(prev => prev.map(proposal => 
        proposal.id === proposalId 
          ? {
              ...proposal,
              title: data.title || proposal.title,
              subfield: data.subfield || proposal.subfield,
              abstract: data.abstract || proposal.abstract,
              updatedAt: new Date().toISOString()
            }
          : proposal
      ));
      
      console.log('✅ Proposal updated successfully');
      return true;
    } catch (err) {
      console.error('❌ Error updating proposal:', err);
      setError('Failed to update proposal');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteProposal = useCallback(async (proposalId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🗑️ Deleting proposal with dummy data:', proposalId);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setProposals(prev => prev.filter(proposal => proposal.id !== proposalId));
      console.log('✅ Proposal deleted successfully');
      return true;
    } catch (err) {
      console.error('❌ Error deleting proposal:', err);
      setError('Failed to delete proposal');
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
