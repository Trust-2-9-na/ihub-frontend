import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useSupervisorCohorts } from '../../../../hooks/useSupervisorCohorts';
import { CohortFilters, Cohort as ModalCohort } from '../../../../types/cohort';
import { CohortFilters as CohortFiltersComponent } from '../../../../sections/Filter/cohort';
import { CohortTable } from '../../../../components/cohort';
import CohortDetailsModal from '../../../../components/modals/cohort/CohortDetailsModal';
import Toast from '../../../../components/common/Toast';
import { SupervisorCohortsHeader } from '../../../../sections/header';

// Import the Cohort type from the API
import { Cohort as APICohort } from '../../../../lib/api/cohorts';

// Create a compatible Cohort type for the table
interface TableCohort {
  id: string;
  name: string;
  description: string;
  status: string;
  currentMembers?: number;
  maxMembers?: number;
  startDate: string;
  endDate: string;
  department?: string;
}

// Helper function to convert API cohort to table cohort
const convertAPICohortToTableCohort = (apiCohort: APICohort): TableCohort => ({
  id: apiCohort.id,
  name: apiCohort.name,
  description: apiCohort.description,
  status: apiCohort.status === 'draft' ? 'upcoming' : apiCohort.status,
  currentMembers: apiCohort.memberCount,
  maxMembers: apiCohort.maxMembers,
  startDate: apiCohort.startDate,
  endDate: apiCohort.endDate,
  department: apiCohort.department,
});

// Helper function to convert API cohort to modal cohort (types/cohort)
const convertAPICohortToModalCohort = (apiCohort: APICohort): ModalCohort => ({
  id: apiCohort.id,
  name: apiCohort.name,
  description: apiCohort.description,
  status: apiCohort.status === 'draft' ? 'upcoming' : apiCohort.status as 'active' | 'inactive' | 'upcoming' | 'completed',
  currentMembers: apiCohort.memberCount,
  maxMembers: apiCohort.maxMembers,
  startDate: apiCohort.startDate,
  endDate: apiCohort.endDate,
  department: apiCohort.department,
  createdBy: apiCohort.createdBy,
  supervisors: [], // Empty array for supervisors
  createdAt: apiCohort.createdAt,
  updatedAt: apiCohort.updatedAt,
});
export default function SupervisorCohortsPage() {
  const [filters, setFilters] = useState<CohortFilters>({});
  const [selectedCohort, setSelectedCohort] = useState<APICohort | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);


  const {
    cohorts: apiCohorts,
    loading,
    error,
    refreshCohorts,
    totalCount,
    currentPage,
    pageSize,
    totalPages,
    setPage,
    setPageSize,
  } = useSupervisorCohorts({
    page: 1,
    pageSize: 10,
    autoFetch: true
  });

  // Convert API cohorts to table-compatible cohorts
  const cohorts = apiCohorts.map(convertAPICohortToTableCohort);

  const handleViewDetails = (cohort: TableCohort) => {
    // Find the original API cohort for the modal
    const apiCohort = apiCohorts.find(ac => ac.id === cohort.id);
    if (apiCohort) {
      setSelectedCohort(apiCohort);
      setShowDetailsModal(true);
    }
  };

  const handleRefresh = () => {
    refreshCohorts();
    setToast({ message: 'Cohorts refreshed successfully!', type: 'success' });
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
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

            {/* Pagination Controls */}
            {cohorts.length > 0 && (
              <div className="bg-white shadow rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-700">Page size:</label>
                    <select
                      value={pageSize}
                      onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                      className="border border-gray-300 rounded-md px-2 py-1 text-sm"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage <= 1}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    
                    <span className="text-sm text-gray-700">
                      Page {currentPage} of {totalPages}
                    </span>
                    
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage >= totalPages}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Details Modal - Read Only */}
            {showDetailsModal && selectedCohort && (
              <CohortDetailsModal
                cohort={convertAPICohortToModalCohort(selectedCohort)}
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
