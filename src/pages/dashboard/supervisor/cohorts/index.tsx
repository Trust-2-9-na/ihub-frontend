import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useCohortManagement } from '../../../../hooks/useCohortManagement';
import { CohortFilters, Cohort } from '../../../../types/cohort';
import { CohortFilters as CohortFiltersComponent } from '../../../../sections/Filter/cohort';
import CohortTable from '../../../../components/cohort/CohortTable';
import CohortDetailsModal from '../../../../components/modals/cohort/CohortDetailsModal';
import Toast from '../../../../components/common/Toast';
import { SupervisorCohortsHeader } from '../../../../sections/header';
export default function SupervisorCohortsPage() {
  const [filters, setFilters] = useState<CohortFilters>({});
  const [selectedCohort, setSelectedCohort] = useState<Cohort | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const {
    cohorts,
    loading,
    error,
    refreshCohorts,
  } = useCohortManagement(filters);

  const handleViewDetails = (cohort: Cohort) => {
    setSelectedCohort(cohort);
    setShowDetailsModal(true);
  };

  const handleRefresh = () => {
    refreshCohorts();
    setToast({ message: 'Cohorts refreshed successfully!', type: 'success' });
  };

  return (
    <ProtectedRoute allowedRoles={['supervisor']}>
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          <div className="space-y-6 p-6">
            {/* Header */}
            <SupervisorCohortsHeader 
              onRefresh={handleRefresh}
              loading={loading}
            />

            {/* Filters */}
            <CohortFiltersComponent
              filters={filters}
              onFiltersChange={setFilters}
            />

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

            {/* Cohorts Table - Read Only */}
            <CohortTable
              cohorts={cohorts}
              loading={loading}
              onViewDetails={handleViewDetails}
              onEdit={undefined}
              onDelete={undefined}
              onManageWindows={undefined}
              selectedCohorts={[]}
              onSelectionChange={() => {}} // No selection functionality
              onSelectAll={() => {}} // No selection functionality
              showSelection={false}
              showEdit={false}
              showDelete={false}
              showManageWindows={false}
            />

            {/* Details Modal - Read Only */}
            {showDetailsModal && selectedCohort && (
              <CohortDetailsModal
                cohort={selectedCohort}
                onClose={() => {
                  setShowDetailsModal(false);
                  setSelectedCohort(null);
                }}
                onEdit={undefined}
                onDelete={undefined}
                showEdit={false}
                showDelete={false}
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
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
