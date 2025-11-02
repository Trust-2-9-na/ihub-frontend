import React, { useState } from 'react';
import DashboardLayout from '../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../guards/ProtectedRoute';
import { useCohortManagement } from '../../../hooks/useCohortManagement';
import { adminCohortApi } from '../../../lib/api/cohorts';
import { CohortFilters, Cohort } from '../../../types/cohort';
import { CohortTable } from '../../../components/cohort';
import { CohortForm } from '../../../components/cohort';
import CohortDetailsModal from '../../../components/modals/cohort/CohortDetailsModal';
import CohortBulkActions from '../../../components/cohort/CohortBulkActions';
import { CohortManagementHeader } from '../../../sections/header/cohort';
import { CohortStats } from '../../../sections/Stats/cohort';
import { CohortFilters as CohortFiltersComponent } from '../../../sections/Filter/cohort';
import Toast from '../../../components/common/Toast';

export default function AdminCohortsPage() {
  const [filters, setFilters] = useState<CohortFilters>({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCohort, setEditingCohort] = useState<Cohort | null>(null);
  const [selectedCohort, setSelectedCohort] = useState<Cohort | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCohorts, setSelectedCohorts] = useState<string[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const {
    cohorts,
    loading,
    error,
    stats,
    createCohort,
    updateCohort,
    deleteCohort,
    deleteCohorts,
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

  const handleAssignSupervisors = async (supervisorIds: string[]) => {
    if (!selectedCohort) return false;
    
    try {
      console.log(`Assigning supervisors ${supervisorIds.join(', ')} to cohort ${selectedCohort.id}`);
      
      const response = await adminCohortApi.assignSupervisors(selectedCohort.id, supervisorIds);
      
      if (response.success) {
        setToast({ 
          message: `Successfully assigned ${supervisorIds.length} supervisor${supervisorIds.length !== 1 ? 's' : ''} to ${selectedCohort.name}`, 
          type: 'success' 
        });
        
        // Refresh cohorts to show updated data
        refreshCohorts();
        return true;
      } else {
        setToast({ 
          message: response.message || 'Failed to assign supervisors. Please try again.', 
          type: 'error' 
        });
        return false;
      }
    } catch (error) {
      console.error('Error assigning supervisors:', error);
      setToast({ 
        message: 'Failed to assign supervisors. Please try again.', 
        type: 'error' 
      });
      return false;
    }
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
      const success = await deleteCohort(cohortId);
      if (success) {
        setToast({ message: 'Cohort deleted successfully!', type: 'success' });
      } else {
        setToast({ message: 'Failed to delete cohort. Please try again.', type: 'error' });
      }
    }
  };

  const handleDeleteSelectedCohorts = async (cohortIds: string[]) => {
    let success = false;
    
    if (cohortIds.length === 1) {
      // Use single delete for one cohort
      console.log('🗑️ Using single delete for 1 cohort');
      success = await deleteCohort(cohortIds[0]);
    } else {
      // Use bulk delete for multiple cohorts
      console.log('🗑️ Using bulk delete for', cohortIds.length, 'cohorts');
      success = await deleteCohorts(cohortIds);
    }
    
    if (success) {
      setToast({ 
        message: `${cohortIds.length} cohort${cohortIds.length !== 1 ? 's' : ''} deleted successfully!`, 
        type: 'success' 
      });
    } else {
      setToast({ 
        message: `Failed to delete ${cohortIds.length} cohort${cohortIds.length !== 1 ? 's' : ''}. Please try again.`, 
        type: 'error' 
      });
    }
  };

  const handleSelectionChange = (cohortId: string, selected: boolean) => {
    if (selected) {
      setSelectedCohorts(prev => [...prev, cohortId]);
    } else {
      setSelectedCohorts(prev => prev.filter(id => id !== cohortId));
    }
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedCohorts(cohorts.map(cohort => cohort.id));
    } else {
      setSelectedCohorts([]);
    }
  };

  const handleClearSelection = () => {
    setSelectedCohorts([]);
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
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          <div className="space-y-6 p-6">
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

          {/* Bulk Actions */}
          <CohortBulkActions
            selectedCohorts={selectedCohorts}
            cohorts={cohorts}
            onDeleteSelected={handleDeleteSelectedCohorts}
            onClearSelection={handleClearSelection}
            loading={loading}
          />

          {/* Cohorts Table */}
          <CohortTable
            cohorts={cohorts}
            loading={loading}
            onViewDetails={handleViewDetails}
            onEdit={handleEditCohort}
            onDelete={handleDeleteCohort}
            selectedCohorts={selectedCohorts}
            onSelectionChange={handleSelectionChange}
            onSelectAll={handleSelectAll}
            showSelection={true}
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
              onAssignSupervisors={handleAssignSupervisors}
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
