import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useCohortManagement } from '../../../../hooks/useCohortManagement';
import { CohortFilters, Cohort } from '../../../../types/cohort';
import { CohortFilters as CohortFiltersComponent } from '../../../../sections/Filter/cohort';
import { CohortTable, CohortDetailsModal } from '../../../../components/cohort';
import Toast from '../../../../components/common/Toast';

import { Buttons } from '../../../../components/buttons';
export default function SupervisorCohortsViewPage() {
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
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-4 sm:mb-0">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">My Cohorts</h1>
                      <p className="text-gray-600 mt-1">
                        View assigned cohorts and their details
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <Buttons onClick={handleRefresh}
                    disabled={loading}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                  </Buttons>
                </div>
              </div>
            </div>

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
