import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useProposalReview } from '../../../../hooks/useProposalReview';
import { ProposalReviewFilters, ReviewDecision } from '../../../../types/proposalReview';
import { WindowProposalSection, ProposalReviewStats } from '../../../../sections/supervisor-proposals';
import Toast from '../../../../components/common/Toast';

export default function SupervisorProposalsPage() {
  const [filters, setFilters] = useState<ProposalReviewFilters>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const {
    windows,
    stats,
    loading,
    error,
    reviewProposal,
    refreshProposals,
  } = useProposalReview(filters);

  const handleReviewProposal = async (proposalId: string, decision: ReviewDecision): Promise<boolean> => {
    const success = await reviewProposal(proposalId, decision);
    if (success) {
      setToast({ 
        message: `Proposal ${decision.decision} successfully!`, 
        type: 'success' 
      });
    } else {
      setToast({ 
        message: 'Failed to review proposal. Please try again.', 
        type: 'error' 
      });
    }
    return success;
  };

  const handleFilterChange = (key: keyof ProposalReviewFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === '' ? undefined : value as any,
    }));
  };

  // Group windows by status
  const activeWindows = windows.filter(window => window.status === 'active');
  const upcomingWindows = windows.filter(window => window.status === 'upcoming');
  const expiredWindows = windows.filter(window => window.status === 'expired');

  if (loading && windows.length === 0) {
    return (
      <ProtectedRoute allowedRoles={['supervisor']}>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading proposals...</span>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['supervisor']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Proposal Reviews</h1>
                <p className="mt-1 text-sm text-gray-600">
                  Review and manage student proposals organized by submission windows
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
          {stats && <ProposalReviewStats stats={stats} loading={loading} />}

          {/* Filters */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                  Search
                </label>
                <input
                  type="text"
                  id="search"
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  placeholder="Search by title or student..."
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
                </select>
              </div>

              <div>
                <label htmlFor="windowId" className="block text-sm font-medium text-gray-700 mb-1">
                  Window
                </label>
                <select
                  id="windowId"
                  value={filters.windowId || ''}
                  onChange={(e) => handleFilterChange('windowId', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Windows</option>
                  {windows.map((window) => (
                    <option key={window.windowId} value={window.windowId}>
                      {window.windowTitle}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="dateFrom" className="block text-sm font-medium text-gray-700 mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  id="dateFrom"
                  value={filters.dateFrom || ''}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Clear Filters */}
            {(filters.search || filters.status || filters.windowId || filters.dateFrom || filters.dateTo) && (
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

          {/* Active Windows */}
          {activeWindows.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Submission Windows</h2>
              <div className="space-y-6">
                {activeWindows.map((window) => (
                  <WindowProposalSection
                    key={window.windowId}
                    window={window}
                    onReview={handleReviewProposal}
                    loading={loading}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Windows */}
          {upcomingWindows.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Submission Windows</h2>
              <div className="space-y-6">
                {upcomingWindows.map((window) => (
                  <WindowProposalSection
                    key={window.windowId}
                    window={window}
                    onReview={handleReviewProposal}
                    loading={loading}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Expired Windows */}
          {expiredWindows.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Closed Submission Windows</h2>
              <div className="space-y-6">
                {expiredWindows.map((window) => (
                  <WindowProposalSection
                    key={window.windowId}
                    window={window}
                    onReview={handleReviewProposal}
                    loading={loading}
                  />
                ))}
              </div>
            </div>
          )}

          {/* No Windows */}
          {windows.length === 0 && !loading && (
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
              <h3 className="mt-2 text-sm font-medium text-gray-900">No submission windows available</h3>
              <p className="mt-1 text-sm text-gray-500">
                There are currently no submission windows with proposals to review.
              </p>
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
