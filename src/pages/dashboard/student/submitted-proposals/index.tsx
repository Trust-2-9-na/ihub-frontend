import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useStudentProposalSubmissions } from '../../../../hooks/useStudentProposalSubmissions';
import { ProposalSubmission, ProposalFilters } from '../../../../types/proposal';
import { SubmittedProposalCard } from '../../../../components/proposal';
import { ProposalStats } from '../../../../sections/Stats/proposal';
import Toast from '../../../../components/common/Toast';

import { Buttons } from '../../../../components/buttons';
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

  // Filter out drafts and group proposals by status
  const nonDraftProposals = proposals.filter(p => p.status !== 'draft');
  const pendingProposals = nonDraftProposals.filter(p => p.status === 'pending');
  const approvedProposals = nonDraftProposals.filter(p => p.status === 'approved');
  const rejectedProposals = nonDraftProposals.filter(p => p.status === 'rejected');

  // Calculate stats (excluding drafts)
  const stats = {
    totalSubmissions: nonDraftProposals.length,
    pendingSubmissions: pendingProposals.length,
    approvedSubmissions: approvedProposals.length,
    rejectedSubmissions: rejectedProposals.length,
    draftSubmissions: 0, // Drafts are managed separately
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
          <div className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="px-8 py-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight">My Submitted Proposals</h1>
                    <p className="mt-0 text-base text-gray-600 font-medium">
                      View and manage your submitted research proposals
                    </p>
                  </div>
                </div>
                <Buttons onClick={refreshProposals}
                  className="inline-flex items-center px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl shadow-lg bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-4 focus:ring-gray-200 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                  Refresh
                </Buttons>
              </div>
            </div>
          </div>








          {/* Stats */}
          <ProposalStats stats={stats} loading={loading} />








          {/* Filters */}
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center mb-6">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3 shadow-sm">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-800">Filter Proposals</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="relative">
                <label htmlFor="search" className="block text-sm font-semibold text-gray-700 mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="p-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-md">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <span>Search Proposals</span>
                  </div>
                </label>
                <input
                  type="text"
                  id="search"
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  placeholder="Search by title..."
                  className="w-full pl-10 pr-4 py-4 border border-gray-400 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-gradient-to-br from-white to-slate-50 hover:border-gray-500 focus:transform focus:-translate-y-0.5 focus:shadow-lg"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>

              <div className="relative">
                <label htmlFor="status" className="block text-sm font-semibold text-gray-700 mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="p-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-md">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <span>Submission Status</span>
                  </div>
                </label>
                <select
                  id="status"
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="w-full pl-10 pr-4 py-4 border border-gray-400 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-gradient-to-br from-white to-slate-50 hover:border-gray-500 focus:transform focus:-translate-y-0.5 focus:shadow-lg"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>

              <div className="relative">
                <label htmlFor="windowId" className="block text-sm font-semibold text-gray-700 mb-2">
                  <div className="flex items-center space-x-2">
                    <div className="p-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-md">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <span>Submission Window</span>
                  </div>
                </label>
                <input
                  type="text"
                  id="windowId"
                  value={filters.windowId || ''}
                  onChange={(e) => handleFilterChange('windowId', e.target.value)}
                  placeholder="Window ID..."
                  className="w-full pl-10 pr-4 py-4 border border-gray-400 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-gradient-to-br from-white to-slate-50 hover:border-gray-500 focus:transform focus:-translate-y-0.5 focus:shadow-lg"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Clear Filters */}
            {(filters.search || filters.status || filters.windowId) && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <Buttons onClick={() => setFilters({})}
                  className="inline-flex items-center px-4 py-2 text-sm font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all duration-200"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Clear all filters
                </Buttons>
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









          {/* Submitted Proposals Table */}
          {nonDraftProposals.length > 0 && (
            <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
              <table className="min-w-full divide-y divide-gray-100">



                <thead className="bg-gradient-to-r from-slate-50 via-gray-50 to-slate-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                      Proposal Details
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                      Subfield
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                      Window
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                      Submitted
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-700 uppercase tracking-wider">
                      Reviewed
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-bold text-slate-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>



                <tbody className="bg-white divide-y divide-gray-100">
                  {nonDraftProposals.map((proposal: ProposalSubmission, index: number) => (
                    <tr key={proposal.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-4 shadow-sm">
                            <span className="text-white font-bold text-sm">
                              {proposal.title.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900">{proposal.title}</div>
                            <div className="text-xs text-gray-500">ID: #{proposal.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {proposal.subfield}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {proposal.windowTitle}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(proposal.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          proposal.status === 'approved' 
                            ? 'bg-green-100 text-green-800' 
                            : proposal.status === 'rejected'
                            ? 'bg-red-100 text-red-800'
                            : proposal.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            proposal.status === 'approved' 
                              ? 'bg-green-400' 
                              : proposal.status === 'rejected'
                              ? 'bg-red-400'
                              : proposal.status === 'pending'
                              ? 'bg-yellow-400'
                              : 'bg-gray-400'
                          }`}></span>
                          {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {proposal.reviewedAt ? new Date(proposal.reviewedAt).toLocaleDateString() : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <Buttons
                            onClick={() => handleViewDetails(proposal)}
                            className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                          >
                            View
                          </Buttons>
                          {proposal.status === 'draft' && (
                            <Buttons
                              onClick={() => handleEditProposal(proposal)}
                              className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                            >
                              Edit
                            </Buttons>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
                
              </table>
            </div>
          )}









          {/* No Proposals */}
          {nonDraftProposals.length === 0 && !loading && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No submitted proposals found</h3>
              <p className="text-gray-600 mb-6">You haven't submitted any proposals yet. Create your first proposal to get started.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Buttons
                  onClick={() => window.location.href = '/dashboard/student/proposals'}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
                >
                  Create Your First Proposal
                </Buttons>
                <Buttons
                  onClick={() => window.location.href = '/dashboard/student/application'}
                  className="border border-gray-300 shadow-sm text-gray-700 bg-white hover:bg-gray-50 px-6 py-3 rounded-lg font-semibold transition-all duration-200"
                >
                  Application Form
                </Buttons>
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
