import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout.tsx';
import RoleRedirect from '../../../../guards/RoleRedirect';
import { useStudentProposalSubmissions } from '../../../../hooks/useStudentProposalSubmissions';
import { ProposalSubmission, ProposalFilters } from '../../../../types/proposal';
import Toast from '../../../../components/common/Toast.tsx';

// Section imports
import DraftProposalsHeader from '../../../../sections/header/student/DraftProposalsHeader';
import DraftProposalsStats from '../../../../sections/Stats/student/DraftProposalsStats';
import DraftProposalsFilters from '../../../../sections/Filter/student/DraftProposalsFilters';
import ErrorDisplay from '../../../../sections/common/ErrorDisplay';
import DraftProposals from '../../../../sections/student/DraftProposals';
export default function DraftProposalsPage() {
  const [filters, setFilters] = useState<ProposalFilters>({ status: 'draft' });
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
        setToast({ message: 'Draft deleted successfully!', type: 'success' });
      } else {
        setToast({ message: 'Failed to delete draft. Please try again.', type: 'error' });
      }
    }
  };

  const handleSubmitProposal = (proposal: ProposalSubmission) => {
    // TODO: Implement submit functionality
    console.log('Submit proposal:', proposal);
    setToast({ message: 'Submit functionality coming soon!', type: 'info' });
  };

  const handleFilterChange = (key: keyof ProposalFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === '' ? undefined : value as any,
    }));
  };

  const handleClearFilters = () => {
    setFilters({ status: 'draft' });
  };

  if (loading && proposals.length === 0) {
    return (
      <RoleRedirect allowedRoles={["student"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading your drafts...</span>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  return (
    <RoleRedirect allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="space-y-6">
          <DraftProposalsHeader onRefresh={refreshProposals} />
          
          <DraftProposalsStats proposals={proposals} />

          <DraftProposalsFilters 
            filters={filters}
            onFiltersChange={handleFilterChange}
            onClearFilters={handleClearFilters}
          />

          <ErrorDisplay error={error} />
          <DraftProposals
            proposals={proposals}
            onViewDetails={handleViewDetails}
            onEditProposal={handleEditProposal}
            onDeleteProposal={handleDeleteProposal}
            onSubmitProposal={handleSubmitProposal}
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
