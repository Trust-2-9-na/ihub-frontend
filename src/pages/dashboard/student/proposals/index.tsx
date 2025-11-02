import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import RoleRedirect from '../../../../guards/RoleRedirect';
import { useStudentProposalSubmissions } from '../../../../hooks/useStudentProposalSubmissions';
import { ProposalSubmission, ProposalFilters } from '../../../../types/proposal';
import { Header, ProposalStats, Filters, ErrorDisplay, SubmittedProposalsTable } from '../../../../sections/submitted-proposals';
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

  return (
    <RoleRedirect allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="space-y-6 p-6">
          <Header onRefresh={refreshProposals} />


          <ProposalStats stats={stats} loading={loading} />


          <Filters 
            filters={filters} 
            onFilterChange={handleFilterChange} 
            onClearFilters={() => setFilters({})} 
          />


          <ErrorDisplay error={error} />
          <SubmittedProposalsTable 
            proposals={proposals} 
            loading={loading} 
            onViewDetails={handleViewDetails} 
            onEditProposal={handleEditProposal} 
          />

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
    </RoleRedirect>
  );
}
