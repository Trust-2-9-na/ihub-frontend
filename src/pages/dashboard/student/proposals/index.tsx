import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import ApplicationForm from '../../../../components/forms/ApplicationForm';
import { Buttons } from '../../../../components/buttons';

interface ProposalData {
  projectTitle: string;
  department: string;
  subfield: string;
  category: string;
  proposalFiles: File[];
  isDraft?: boolean;
}

export default function StudentProposals() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Simulate loading proposals
    const loadProposals = async () => {
      try {
        setLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data for now
        const mockProposals = [
          {
            id: 1,
            title: "AI-Powered Learning System",
            status: "draft",
            submittedAt: null,
            window: "Fall 2024",
            department: "Computer Science",
            subfield: "Machine Learning",
            category: "research"
          },
          {
            id: 2,
            title: "Mobile App for Campus Navigation",
            status: "submitted",
            submittedAt: "2024-01-15",
            window: "Spring 2024",
            department: "Software Engineering",
            subfield: "Mobile Development",
            category: "development"
          }
        ];
        
        setProposals(mockProposals);
        setError(null);
      } catch (err) {
        setError('Failed to load proposals');
        console.error('Error loading proposals:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProposals();
  }, []);

  const handleCreateProposal = () => {
    setShowCreateForm(true);
  };

  const handleSubmitProposal = async (data: ProposalData) => {
    setIsSubmitting(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Add the new proposal to the list
      const newProposal = {
        id: Date.now(), // Simple ID generation
        title: data.projectTitle,
        status: data.isDraft ? 'draft' : 'submitted',
        submittedAt: data.isDraft ? null : new Date().toISOString(),
        window: 'Fall 2024',
        department: data.department,
        subfield: data.subfield,
        category: data.category
      };
      
      setProposals(prev => [newProposal, ...prev]);
      setShowCreateForm(false);
      
      console.log('Proposal submitted:', data);
    } catch (err) {
      console.error('Error submitting proposal:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditProposal = (proposalId: number) => {
    console.log('Edit proposal:', proposalId);
    // TODO: Implement edit proposal functionality
  };

  const handleSubmitExistingProposal = (proposalId: number) => {
    console.log('Submit proposal:', proposalId);
    // TODO: Implement submit proposal functionality
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['student']}>
        <DashboardLayout>
          <div className="p-6">
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading proposals...</p>
              </div>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['student']}>
      <DashboardLayout>
        <div className="p-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">My Proposals</h1>
            <p className="text-gray-600 mt-1">Manage your research proposals</p>
          </div>

          {/* Create Proposal Form */}
          {showCreateForm && (
            <div className="mb-8 bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Create New Proposal</h2>
                <Buttons
                  onClick={() => setShowCreateForm(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  Cancel
                </Buttons>
              </div>
              <ApplicationForm
                onSubmit={handleSubmitProposal}
                loading={isSubmitting}
              />
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          


          {/* Proposals List */}
          
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
