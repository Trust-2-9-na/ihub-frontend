import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Header, Statistics, Filters, CohortsTable } from '../../../../../sections/cohort-opsadmin';
import { CohortForm } from '../../../../../components/cohort';
import CreateProgressEntityModal from '../../../../../components/modals/admin/CreateProgressEntityModal';
import { Users, X, CheckCircle, XCircle, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { Buttons } from '../../../../../components/buttons';

import { useCohorts } from '../../../../../hooks/useCohorts';
import { Cohort } from '../../../../../lib/api/cohorts';

// Mock supervisors for the form
const mockSupervisors = [
  { id: '1', name: 'Dr. Jane Smith', email: 'jane.smith@university.edu', department: 'Computer Science' },
  { id: '2', name: 'Dr. Bob Johnson', email: 'bob.johnson@university.edu', department: 'Engineering' },
  { id: '3', name: 'Dr. Alice Brown', email: 'alice.brown@university.edu', department: 'Mathematics' }
];

export default function OperationsAdminCohortsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const {
    cohorts,
    loading,
    error,
    totalCount,
    currentPage,
    pageSize,
    hasNextPage,
    hasPrevPage,
    refetch,
    createCohort: createCohortAPI,
    updateCohort: updateCohortAPI,
    deleteCohort: deleteCohortAPI,
    setPage,
    setPageSize,
  } = useCohorts(1, 10);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCohort, setEditingCohort] = useState<Cohort | null>(null);
  const [selectedCohort, setSelectedCohort] = useState<Cohort | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  // Progress entity modal state
  const [showProgressEntityModal, setShowProgressEntityModal] = useState(false);
  const [createdCohortId, setCreatedCohortId] = useState<number | null>(null);


  const filteredCohorts = cohorts.filter(cohort => {
    const matchesSearch = searchTerm === '' ||
      cohort.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cohort.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cohort.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || cohort.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate stats from all cohorts (not filtered)
  const stats = {
    totalCohorts: totalCount || cohorts.length,
    activeCohorts: cohorts.filter(c => c.status === 'active').length,
    totalMembers: cohorts.reduce((sum, c) => sum + (c.memberCount || 0), 0),
    maxCapacity: cohorts.reduce((sum, c) => sum + (c.maxMembers || 0), 0),
  };

  const hasActiveFilters = searchTerm !== '' || statusFilter !== 'all';

  const handleCreateCohort = () => {
    setShowCreateForm(true);
  };

  const handleEditCohort = (cohort: any) => {
    setEditingCohort(cohort);
    setShowCreateForm(true);
  };

  const handleDeleteCohort = async (cohortIds: string | string[]) => {
    const idsArray = Array.isArray(cohortIds) ? cohortIds : [cohortIds];
    const message = idsArray.length === 1 
      ? 'Are you sure you want to delete this cohort?'
      : `Are you sure you want to delete ${idsArray.length} cohorts?`;
    
    if (window.confirm(message)) {
      try {
        await deleteCohortAPI(cohortIds);
        setToast({ message: 'Cohort(s) deleted successfully', type: 'success' });
      } catch (error) {
        setToast({ 
          message: error instanceof Error ? error.message : 'Failed to delete cohort(s)', 
          type: 'error' 
        });
      }
    }
  };

  const handleToggleStatus = async (cohortId: string) => {
    try {
      // Find the cohort to get current status
      const cohort = cohorts.find(c => c.id === cohortId);
      if (cohort) {
        const newStatus = cohort.status === 'active' ? 'inactive' : 'active';
        await updateCohortAPI(cohortId, { status: newStatus });
        setToast({ message: 'Cohort status updated successfully', type: 'success' });
      }
    } catch (error) {
      setToast({ 
        message: error instanceof Error ? error.message : 'Failed to update status', 
        type: 'error' 
      });
    }
  };

  const handleViewDetails = (cohort: any) => {
    setSelectedCohort(cohort);
    setShowDetailsModal(true);
  };

  const handleAssignSupervisor = (cohortId: string) => {
    setToast({ message: `Assign supervisor functionality for cohort ${cohortId}`, type: 'info' });
  };

  const handleAssignStudents = (cohortId: string) => {
    setToast({ message: `Assign students functionality for cohort ${cohortId}`, type: 'info' });
  };

  const handleRefresh = () => {
    refetch();
    setToast({ message: 'Cohorts refreshed', type: 'info' });
  };

  const handleCloseForm = () => {
    setShowCreateForm(false);
    setEditingCohort(null);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedCohort(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle size={16} />;
      case 'inactive': return <XCircle size={16} />;
      case 'draft': return <Clock size={16} />;
      case 'completed': return <CheckCircle size={16} />;
      default: return <Clock size={16} />;
    }
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard
        privilegeId="cohort_read"
        requireOpsAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Users size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need Operations Admin privileges to access cohort management.
              </p>
              <p className="text-sm text-gray-500">
                Current user: {user?.username} | Role: {user?.role} | AdminType: {user?.adminType}
              </p>
            </div>
          </div>
        }
      >
        <DashboardLayout>
          <div className="space-y-6 p-6">
            <Header 
              onRefresh={handleRefresh} 
              onCreateCohort={handleCreateCohort} 
            />

            <Statistics stats={stats} />

            <Filters 
              searchTerm={searchTerm}
              statusFilter={statusFilter}
              onSearchChange={setSearchTerm}
              onStatusChange={setStatusFilter}
              onClearFilters={clearFilters}
            />

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <XCircle className="h-5 w-5 text-red-400 mr-2" />
                  <p className="text-sm text-red-700">{error}</p>
                  <Buttons
                    onClick={refetch}
                    variant="contained"
                    color="primary"
                    size="medium"
                  >
                    Retry
                  </Buttons>
                </div>
              </div>
            )}
            
            <CohortsTable
              cohorts={filteredCohorts}
              loading={loading}
              onViewDetails={handleViewDetails}
              onEditCohort={handleEditCohort}
              onDeleteCohort={handleDeleteCohort}
              onCreateCohort={handleCreateCohort}
              hasActiveFilters={hasActiveFilters}
            />

            {/* Pagination Controls */}
            {!loading && cohorts.length > 0 && !hasActiveFilters && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Page Size Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Show</span>
                    <select
                      value={pageSize}
                      onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                      className="border border-gray-300 rounded-md pl-3 pr-8 py-1.5 text-sm font-medium text-gray-700 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0c1e74] focus:border-transparent transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2012%2012%22%3E%3Cpath%20fill%3D%22%23374151%22%20d%3D%22M6%209L1%204h10z%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[length:12px_12px] bg-[right_0.75rem_center]"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </div>

                  {/* Pagination Controls */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={!hasPrevPage}
                      className={`p-2 rounded-lg transition-all ${
                        hasPrevPage
                          ? 'text-[#0c1e74] hover:bg-gray-100 cursor-pointer'
                          : 'text-gray-300 cursor-not-allowed opacity-50'
                      }`}
                    >
                      <ChevronLeft size={20} />
                    </button>
                    
                    <div className="flex items-center gap-1">
                      {(() => {
                        const totalPages = Math.ceil((totalCount || cohorts.length) / pageSize) || 1;
                        const pagesToShow = Math.min(5, totalPages);
                        const startPage = currentPage <= 3 ? 1 : 
                                         currentPage >= totalPages - 2 ? Math.max(1, totalPages - 4) :
                                         currentPage - 2;
                        
                        return Array.from({ length: pagesToShow }, (_, i) => {
                          const pageNum = startPage + i;
                          if (pageNum > totalPages) return null;
                          
                          return (
                            <button
                              key={pageNum}
                              onClick={() => handlePageChange(pageNum)}
                              style={{
                                backgroundColor: pageNum === currentPage ? '#0c1e74' : 'transparent',
                                color: pageNum === currentPage ? '#ffffff' : '#374151',
                              }}
                              className={`min-w-[36px] h-[36px] px-3 text-sm font-medium rounded-lg transition-all ${
                                pageNum === currentPage
                                  ? 'shadow-sm'
                                  : 'hover:bg-gray-100 border border-gray-300'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        });
                      })()}
                    </div>
                    
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={!hasNextPage}
                      className={`p-2 rounded-lg transition-all ${
                        hasNextPage
                          ? 'text-[#0c1e74] hover:bg-gray-100 cursor-pointer'
                          : 'text-gray-300 cursor-not-allowed opacity-50'
                      }`}
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Active Filters Info */}
            {hasActiveFilters && filteredCohorts.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-blue-800">
                      Showing <span className="font-semibold">{filteredCohorts.length}</span> of <span className="font-semibold">{totalCount || cohorts.length}</span> cohorts matching your filters
                    </span>
                  </div>
                  <Buttons
                    onClick={clearFilters}
                    variant="text"
                    color="primary"
                    size="small"
                    className="text-blue-700 hover:text-blue-900"
                  >
                    Clear Filters
                  </Buttons>
                </div>
              </div>
            )}

            {/* Filtered Results Info */}
            {hasActiveFilters && filteredCohorts.length === 0 && !loading && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <Users className="h-5 w-5 text-yellow-600 mt-0.5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-yellow-900 mb-1">No cohorts match your filters</h3>
                    <p className="text-sm text-yellow-700 mb-3">
                      Try adjusting your search or status filter to see more results.
                    </p>
                    <Buttons
                      onClick={clearFilters}
                      variant="contained"
                      color="primary"
                      size="small"
                    >
                      Clear Filters
                    </Buttons>
                  </div>
                </div>
              </div>
            )}

            {/* Details Modal */}
            {showDetailsModal && selectedCohort && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Cohort Details</h3>
                      <Buttons onClick={handleCloseDetails} variant="text" color="default" size="small">
                        <X size={20} />
                      </Buttons>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{selectedCohort.name}</h4>
                        <p className="text-gray-600 mt-1">{selectedCohort.description}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Status</label>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedCohort.status)}`}>
                            {getStatusIcon(selectedCohort.status)}
                            <span className="ml-1 capitalize">{selectedCohort.status}</span>
                          </span>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Department</label>
                          <p className="text-sm text-gray-900">{selectedCohort.department}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Start Date</label>
                          <p className="text-sm text-gray-900">{new Date(selectedCohort.startDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">End Date</label>
                          <p className="text-sm text-gray-900">{new Date(selectedCohort.endDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Members</label>
                          <p className="text-sm text-gray-900">{selectedCohort.memberCount} / {selectedCohort.maxMembers}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Supervisor</label>
                          <p className="text-sm text-gray-900">{selectedCohort.supervisor}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex justify-end space-x-3">
                      <Buttons
                        onClick={() => {
                          router.push(`/dashboard/admin/operations/cohorts/${selectedCohort.id}`);
                        }}
                        variant="contained"
                        color="primary"
                        size="medium"
                      >
                        Manage
                      </Buttons>
                      <Buttons
                        onClick={() => {
                          handleCloseDetails();
                          handleEditCohort(selectedCohort);
                        }}
                        variant="contained"
                        color="primary"
                        size="medium"
                      >
                        Edit Cohort
                      </Buttons>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Toast */}
            {toast && (
              <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
              />
            )}
          </div>
        </DashboardLayout>

        {/* Create/Edit Form Modal - Outside DashboardLayout for proper positioning */}
        {showCreateForm && (
          <CohortForm
            cohort={editingCohort}
            onSubmit={async (data) => {
              try {
                if (editingCohort) {
                  await updateCohortAPI(editingCohort.id, data);
                  setToast({ message: 'Cohort updated successfully!', type: 'success' });
                  await refetch();
                  return true;
                } else {
                  const result = await createCohortAPI(data);
                  setToast({ message: 'Cohort created successfully!', type: 'success' });
                  
                  // Close the cohort form first
                  handleCloseForm();
                  
                  // Refetch data
                  await refetch();
                  
                  // Prompt to create progress entity if cohort was successfully created
                  if (result && result.cohort_id) {
                    // Use setTimeout to ensure CohortForm is fully closed before showing progress modal
                    setTimeout(() => {
                      setCreatedCohortId(result.cohort_id);
                      setShowProgressEntityModal(true);
                    }, 100);
                  }
                  
                  return true;
                }
              } catch (error) {
                setToast({ 
                  message: error instanceof Error ? error.message : 'An error occurred', 
                  type: 'error' 
                });
                return false;
              }
            }}
            onCancel={handleCloseForm}
            title={editingCohort ? 'Edit Cohort' : 'Create New Cohort'}
          />
        )}

        {/* Progress Entity Creation Modal */}
        {showProgressEntityModal && createdCohortId && (
          <CreateProgressEntityModal
            isOpen={showProgressEntityModal}
            onClose={() => {
              setShowProgressEntityModal(false);
              setCreatedCohortId(null);
            }}
            cohortId={createdCohortId}
            onComplete={(success) => {
              if (success) {
                setToast({ message: 'Progress entity created successfully!', type: 'success' });
              }
              setShowProgressEntityModal(false);
              setCreatedCohortId(null);
            }}
          />
        )}
      </PrivilegeGuard>
    </ProtectedRoute>
  );
}
