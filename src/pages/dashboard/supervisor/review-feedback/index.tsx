import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import RouteGuard from '../../../../guards/RouteGuard';
import { useProposalReview } from '../../../../hooks/useProposalReview';
import { ProposalReviewFilters, ReviewDecision, ProposalReview } from '../../../../types/proposalReview';
import Toast from '../../../../components/common/Toast';
import { 
  ReviewFormTable, 
  ReviewFormModal 
} from '../../../../components/proposal';
import { ReviewFormFilters } from '../../../../sections/Filter/proposal-review';
import { ReviewFormHeader } from '../../../../sections/header/proposal-review';
import { ReviewFormStats } from '../../../../sections/Stats/proposal-review';

export default function ReviewFeedbackPage() {
  const [filters, setFilters] = useState<ProposalReviewFilters>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<ProposalReview | null>(null);
  const [reviewMode, setReviewMode] = useState<'simple' | 'advanced'>('simple');

  const {
    windows,
    stats,
    loading,
    error,
    reviewProposal,
    refreshProposals,
  } = useProposalReview(filters);

  // Load proposals on component mount and when filters change
  useEffect(() => {
    refreshProposals();
  }, [filters, refreshProposals]);

  const handleReviewProposal = async (proposalId: string, decision: ReviewDecision): Promise<boolean> => {
    const success = await reviewProposal(proposalId, decision);
    if (success) {
      setToast({ 
        message: `Proposal ${decision.decision} successfully!`, 
        type: 'success' 
      });
      await refreshProposals(); // Refresh the list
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
      [key]: value === '' ? undefined : value as string,
    }));
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  const handleViewProposal = (proposal: ProposalReview) => {
    setSelectedProposal(proposal);
    setShowReviewModal(true);
  };

  const handleCloseModal = () => {
    setShowReviewModal(false);
    setSelectedProposal(null);
  };

  const handleExportData = () => {
    // TODO: Implement export functionality
    setToast({ 
      message: 'Export functionality coming soon!', 
      type: 'info' 
    });
  };

  const handleRefreshData = async () => {
    await refreshProposals();
    setToast({ 
      message: 'Data refreshed successfully!', 
      type: 'success' 
    });
  };

  // Group windows by status
  const activeWindows = windows.filter(window => window.status === 'active');
  const upcomingWindows = windows.filter(window => window.status === 'upcoming');
  const expiredWindows = windows.filter(window => window.status === 'expired');

  if (loading && windows.length === 0) {
    return (
      <RouteGuard allowedRoles={['supervisor']}>
        <DashboardLayout>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
            <div className="text-center">
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-400 animate-ping"></div>
              </div>
              <p className="mt-4 text-lg font-medium text-gray-600">Loading proposals...</p>
              <p className="mt-2 text-sm text-gray-500">Please wait while we fetch review data</p>
            </div>
          </div>
        </DashboardLayout>
      </RouteGuard>
    );
  }

  return (
    <RouteGuard allowedRoles={['supervisor']}>
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23f8fafc%22%20fill-opacity%3D%220.4%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%221.5%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30"></div>
          
          <div className="relative space-y-8 p-6">
            {/* Header */}
            <div className="relative">
              <ReviewFormHeader 
                onExportData={handleExportData}
                onRefreshData={handleRefreshData}
                onToggleMode={() => setReviewMode(reviewMode === 'simple' ? 'advanced' : 'simple')}
                reviewMode={reviewMode}
              />
            </div>

            {/* Stats */}
            <div className="relative">
              <ReviewFormStats stats={stats} />
            </div>

            {/* Filters */}
            <div className="relative">
              <ReviewFormFilters 
                filters={filters}
                onFiltersChange={handleFilterChange}
                onClearFilters={handleClearFilters}
                windows={windows}
              />
            </div>

            {/* Error Display */}
            {error && (
              <div className="relative">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 shadow-lg">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg className="h-8 w-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-red-800">Error Loading Proposals</h3>
                      <p className="mt-2 text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Active Windows */}
            {activeWindows.length > 0 && (
              <div className="relative">
                <ReviewFormTable
                  title="Active Submission Windows"
                  windows={activeWindows}
                  onReviewProposal={handleReviewProposal}
                  onViewProposal={handleViewProposal}
                  loading={loading}
                />
              </div>
            )}

            {/* Upcoming Windows */}
            {upcomingWindows.length > 0 && (
              <div className="relative">
                <ReviewFormTable
                  title="Upcoming Submission Windows"
                  windows={upcomingWindows}
                  onReviewProposal={handleReviewProposal}
                  onViewProposal={handleViewProposal}
                  loading={loading}
                />
              </div>
            )}

            {/* Expired Windows */}
            {expiredWindows.length > 0 && (
              <div className="relative">
                <ReviewFormTable
                  title="Expired Submission Windows"
                  windows={expiredWindows}
                  onReviewProposal={handleReviewProposal}
                  onViewProposal={handleViewProposal}
                  loading={loading}
                />
              </div>
            )}

            {/* No Data State */}
            {windows.length === 0 && !loading && (
              <div className="relative">
                <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-12 text-center">
                  <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl mb-6">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">No Proposals to Review</h3>
                  <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                    There are currently no proposals available for review. Check back later or contact the admin to create submission windows.
                  </p>
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                    <span>Waiting for new proposals</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Review Modal */}
        {showReviewModal && selectedProposal && (
          <ReviewFormModal
            isOpen={showReviewModal}
            onClose={handleCloseModal}
            proposal={selectedProposal}
            onSubmit={handleReviewProposal}
            mode={reviewMode}
          />
        )}

        {/* Toast Notifications */}
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </DashboardLayout>
    </RouteGuard>
  );
}
