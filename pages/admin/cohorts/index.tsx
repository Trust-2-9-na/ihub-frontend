import React, { useState } from 'react';
import DashboardLayout from '../../../src/layouts/DashboardLayout';
import ProtectedRoute from '../../../src/guards/ProtectedRoute';
import { useCohortManagement } from '../../../src/hooks/useCohortManagement';
import { CohortFilters, Cohort } from '../../../src/types/cohort';
import CohortManagementHeader from '../../../src/components/admin/cohorts/CohortManagementHeader';
import CohortStats from '../../../src/components/admin/cohorts/CohortStats';
import CohortFiltersComponent from '../../../src/components/admin/cohorts/CohortFilters';
import CohortTable from '../../../src/components/admin/cohorts/CohortTable';
import CohortForm from '../../../src/components/admin/cohorts/CohortForm';
import CohortDetailsModal from '../../../src/components/admin/cohorts/CohortDetailsModal';
import Toast from '../../../src/components/common/Toast';

export default function AdminCohortsPage() {
  const [filters, setFilters] = useState<CohortFilters>({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCohort, setEditingCohort] = useState<Cohort | null>(null);
  const [selectedCohort, setSelectedCohort] = useState<Cohort | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const {
    cohorts,
    loading,
    error,
    stats,
    createCohort,
    updateCohort,
    deleteCohort,
    refreshCohorts,
  } = useCohortManagement(filters);

  const handleCreateCohort = async (data: any) => {
    const success = await createCohort(data);
    if (success) {
      setShowCreateForm(false);
      setToast({ message: 'Cohort created successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to create cohort. Please try again.', type: 'error' });
    }
    return success;
  };

  const handleUpdateCohort = async (data: any) => {
    if (!editingCohort) return false;
    const success = await updateCohort(editingCohort.id, data);
    if (success) {
      setEditingCohort(null);
    }
    return success;
  };

  const handleDeleteCohort = async (cohortId: string) => {
    if (window.confirm('Are you sure you want to delete this cohort?')) {
      await deleteCohort(cohortId);
    }
  };

  const handleViewDetails = (cohort: Cohort) => {
    setSelectedCohort(cohort);
    setShowDetailsModal(true);
  };

  const handleEditCohort = (cohort: Cohort) => {
    setEditingCohort(cohort);
    setShowCreateForm(true);
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <CohortManagementHeader
            onCreateNew={() => setShowCreateForm(true)}
            onRefresh={refreshCohorts}
            loading={loading}
          />

          {/* Stats */}
          {stats && <CohortStats stats={stats} />}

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

          {/* Cohorts Table */}
          <CohortTable
            cohorts={cohorts}
            loading={loading}
            onViewDetails={handleViewDetails}
            onEdit={handleEditCohort}
            onDelete={handleDeleteCohort}
          />

          {/* Create/Edit Form Modal */}
          {showCreateForm && (
            <CohortForm
              cohort={editingCohort}
              onSubmit={editingCohort ? handleUpdateCohort : handleCreateCohort}
              onCancel={() => {
                setShowCreateForm(false);
                setEditingCohort(null);
              }}
              title={editingCohort ? 'Edit Cohort' : 'Create New Cohort'}
            />
          )}

          {/* Details Modal */}
          {showDetailsModal && selectedCohort && (
            <CohortDetailsModal
              cohort={selectedCohort}
              onClose={() => {
                setShowDetailsModal(false);
                setSelectedCohort(null);
              }}
              onEdit={() => {
                setShowDetailsModal(false);
                handleEditCohort(selectedCohort);
              }}
              onDelete={() => {
                setShowDetailsModal(false);
                handleDeleteCohort(selectedCohort.id);
              }}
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
      </DashboardLayout>
    </ProtectedRoute>
  );
}
