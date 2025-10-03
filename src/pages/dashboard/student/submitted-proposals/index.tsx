import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useStudentProposalSubmissions } from '../../../../hooks/useStudentProposalSubmissions';
import { ProposalSubmission, ProposalFilters } from '../../../../types/proposal';
import SubmittedProposalCard from '../../../../components/student/proposals/SubmittedProposalCard';
import ProposalStats from '../../../../components/student/proposals/ProposalStats';
import Toast from '../../../../components/common/Toast';

export default function SubmittedProposalsPage() {
  const [filters, setFilters] = useState<ProposalFilters>({});
  const [selectedProposal, setSelectedProposal] = useState<ProposalSubmission | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const {
    proposals,
    loading,
    error,
    deleteProposal,
    refreshProposals,
  } = useStudentProposalSubmissions(filters);

  const handleViewDetails = (proposal: ProposalSubmission) => {
    setSelectedProposal(proposal);
    setShowDetailsModal(true);
  };

  const handleEditProposal = (proposal: ProposalSubmission) => {
    // TODO: Implement edit functionality
    console.log('Edit proposal:', proposal);
    setToast({ message: 'Edit functionality coming soon!', type: 'info' });
  };

  const handleDeleteProposal = async (proposal: ProposalSubmission) => {
    if (window.confirm(`Are you sure you want to delete "${proposal.title}"?`)) {
      const success = await deleteProposal(proposal.id);
      if (success) {
        setToast({ message: 'Proposal deleted successfully!', type: 'success' });
      } else {
        setToast({ message: 'Failed to delete proposal. Please try again.', type: 'error' });
      }
    }
  };

  const handleFilterChange = (key: keyof ProposalFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === '' ? undefined : value as any,
    }));
  };

  // Group proposals by status
  const pendingProposals = proposals.filter(p => p.status === 'pending');
  const approvedProposals = proposals.filter(p => p.status === 'approved');
  const rejectedProposals = proposals.filter(p => p.status === 'rejected');
  const draftProposals = proposals.filter(p => p.status === 'draft');

  // Calculate stats
  const stats = {
    totalSubmissions: proposals.length,
    pendingSubmissions: pendingProposals.length,
    approvedSubmissions: approvedProposals.length,
    rejectedSubmissions: rejectedProposals.length,
    draftSubmissions: draftProposals.length,
  };

  if (loading && proposals.length === 0) {
    return (
      <ProtectedRoute allowedRoles={['student']}>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading your proposals...</span>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['student']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Submitted Proposals</h1>
                <p className="mt-1 text-sm text-gray-600">
                  View and manage your submitted research proposals
                </p>
              </div>
              <button
                onClick={refreshProposals}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <svg
                  className="-ml-1 mr-2 h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Refresh
              </button>
            </div>
          </div>

          {/* Stats */}
          <ProposalStats stats={stats} loading={loading} />

          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                  Search
                </label>
                <input
                  type="text"
                  id="search"
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  placeholder="Search by title..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  id="status"
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div>
                <label htmlFor="windowId" className="block text-sm font-medium text-gray-700 mb-1">
                  Submission Window
                </label>
                <input
                  type="text"
                  id="windowId"
                  value={filters.windowId || ''}
                  onChange={(e) => handleFilterChange('windowId', e.target.value)}
                  placeholder="Window ID..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Clear Filters */}
            {(filters.search || filters.status || filters.windowId) && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setFilters({})}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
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

          {/* Draft Proposals */}
          {draftProposals.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Draft Proposals</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {draftProposals.map((proposal) => (
                  <SubmittedProposalCard
                    key={proposal.id}
                    proposal={proposal}
                    onViewDetails={handleViewDetails}
                    onEdit={handleEditProposal}
                    onDelete={handleDeleteProposal}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Pending Proposals */}
          {pendingProposals.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Pending Review</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingProposals.map((proposal) => (
                  <SubmittedProposalCard
                    key={proposal.id}
                    proposal={proposal}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Approved Proposals */}
          {approvedProposals.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Approved Proposals</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {approvedProposals.map((proposal) => (
                  <SubmittedProposalCard
                    key={proposal.id}
                    proposal={proposal}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Rejected Proposals */}
          {rejectedProposals.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Rejected Proposals</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rejectedProposals.map((proposal) => (
                  <SubmittedProposalCard
                    key={proposal.id}
                    proposal={proposal}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>
            </div>
          )}

          {/* No Proposals */}
          {proposals.length === 0 && !loading && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No proposals submitted</h3>
              <p className="mt-1 text-sm text-gray-500">
                You haven't submitted any proposals yet. Start by submitting a proposal to an available window.
              </p>
              <div className="mt-6">
                <a
                  href="/dashboard/student/proposals"
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Submit Your First Proposal
                </a>
              </div>
            </div>
          )}

          {/* Toast Notifications */}
          {toast && (
            <Toast
              message={toast.message}
              type={toast.type}
              onClose={() => setToast(null)}
            />
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
