import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout.tsx';
import ProtectedRoute from '../../../../guards/ProtectedRoute.tsx';
import { useProposalReview } from '../../../../hooks/useProposalReview';
import { ProposalReviewFilters, ReviewDecision } from '../../../../types/proposalReview';
import { WindowProposalSection } from '../../../../components/proposal';
import { ProposalReviewStats } from '../../../../sections/supervisor-proposals';
import Toast from '../../../../components/common/Toast.tsx';

import { Buttons } from '../../../../components/buttons/index';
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
              <Buttons onClick={refreshProposals}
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
              </Buttons>
            </div>
          </div>

          {/* Stats */}
          {stats && <ProposalReviewStats stats={stats} loading={loading} />}

          {/* Filters */}
          <div className="bg-white shadow-xl rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-6 py-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900">
                  Filter Proposal Reviews
                </h3>
              </div>
              
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {/* Search Filter */}
                <div className="group">
                  <label htmlFor="search" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="p-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-md">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                      <span>Search Reviews</span>
                    </div>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400 group-hover:text-gray-500 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      id="search"
                      value={filters.search || ''}
                      onChange={(e) => handleFilterChange('search', e.target.value)}
                      placeholder="Search by title or student..."
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all duration-200 hover:shadow-md hover:border-gray-400 bg-white"
                    />
                  </div>
                </div>

                {/* Status Filter */}
                <div className="group">
                  <label htmlFor="status" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="p-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-md">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <span>Status</span>
                    </div>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400 group-hover:text-gray-500 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <select
                      id="status"
                      value={filters.status || ''}
                      onChange={(e) => handleFilterChange('status', e.target.value)}
                      className="block w-full pl-10 pr-10 py-3 text-base border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all duration-200 hover:shadow-md hover:border-gray-400 bg-white appearance-none cursor-pointer"
                    >
                      <option value="">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Window Filter */}
                <div className="group">
                  <label htmlFor="windowId" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="p-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-md">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <span>Window</span>
                    </div>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400 group-hover:text-gray-500 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <select
                      id="windowId"
                      value={filters.windowId || ''}
                      onChange={(e) => handleFilterChange('windowId', e.target.value)}
                      className="block w-full pl-10 pr-10 py-3 text-base border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all duration-200 hover:shadow-md hover:border-gray-400 bg-white appearance-none cursor-pointer"
                    >
                      <option value="">All Windows</option>
                      {windows.map((window) => (
                        <option key={window.windowId} value={window.windowId}>
                          {window.windowTitle}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Date Filter */}
                <div className="group">
                  <label htmlFor="dateFrom" className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="p-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-md">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <span>From Date</span>
                    </div>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400 group-hover:text-gray-500 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <input
                      type="date"
                      id="dateFrom"
                      value={filters.dateFrom || ''}
                      onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 sm:text-sm transition-all duration-200 hover:shadow-md hover:border-gray-400 bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Clear Filters Button */}
              {(filters.search || filters.status || filters.windowId || filters.dateFrom || filters.dateTo) && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <Buttons onClick={() => setFilters({})}
                    className="inline-flex items-center px-4 py-2.5 border border-gray-300 shadow-sm text-sm font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-md hover:border-gray-400 transform hover:-translate-y-0.5"
                  >
                    <div className="p-1 bg-gradient-to-r from-red-500 to-pink-500 rounded-md mr-2">
                      <svg className="h-3 w-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                    Clear Filters
                  </Buttons>
                </div>
              )}
            </div>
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
            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900">Active Submission Windows</h2>
                <div className="flex items-center px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 rounded-full text-sm font-semibold border border-green-200">
                  {activeWindows.length} Active
                </div>
              </div>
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
            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900">Upcoming Submission Windows</h2>
                <div className="flex items-center px-3 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 rounded-full text-sm font-semibold border border-blue-200">
                  {upcomingWindows.length} Upcoming
                </div>
              </div>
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
            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-gray-500 to-slate-500 rounded-lg">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900">Closed Submission Windows</h2>
                <div className="flex items-center px-3 py-1 bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 rounded-full text-sm font-semibold border border-gray-200">
                  {expiredWindows.length} Closed
                </div>
              </div>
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
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="h-8 w-8 text-gray-400"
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
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No submission windows available</h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                There are currently no submission windows with proposals to review. Check back later or create new submission windows.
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
