import React, { useState } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Header, Statistics, Filters, CohortsTable } from '../../../../../sections/cohort-opsadmin';
import { Users, X, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Buttons } from '../../../../../components/buttons';
import styles from '../../../../../styles/componentStyles/Forms.module.css';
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

  // Debug logging (development only)
  if (process.env.NODE_ENV === 'development') {
    console.log('OperationsAdminCohortsPage - User:', user);
    console.log('OperationsAdminCohortsPage - User adminType:', user?.adminType);
    console.log('OperationsAdminCohortsPage - User role:', user?.role);
  }

  const filteredCohorts = cohorts.filter(cohort => {
    const matchesSearch = searchTerm === '' ||
      cohort.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cohort.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cohort.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || cohort.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const stats = {
    totalCohorts: cohorts.length,
    activeCohorts: cohorts.filter(c => c.status === 'active').length,
    totalMembers: cohorts.reduce((sum, c) => sum + c.memberCount, 0),
    maxCapacity: cohorts.reduce((sum, c) => sum + c.maxMembers, 0),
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
          <div className="space-y-6">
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
                    className="ml-auto px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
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

            {/* Create/Edit Form Modal */}
            {showCreateForm && (
              <div className="fixed inset-0 bg-gray-900 bg-opacity-60 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
                <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden">
                  <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                          <Users className="w-5 h-5 text-white" size={20} />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">
                          {editingCohort ? 'Edit Cohort' : 'Create New Cohort'}
                        </h3>
                      </div>
                      <Buttons 
                        onClick={handleCloseForm} 
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200"
                      >
                        <X size={20} />
                      </Buttons>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {editingCohort ? 'Update cohort information and settings' : 'Set up a new cohort with members and timeline'}
                    </p>
                  </div>

                  <div className="p-8">
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      const formData = new FormData(e.target as HTMLFormElement);
                      const data = {
                        name: formData.get('name') as string,
                        description: formData.get('description') as string,
                        startDate: formData.get('startDate') as string,
                        endDate: formData.get('endDate') as string,
                        department: 'General', // Default value
                        maxMembers: 30, // Default value
                        supervisor: formData.get('supervisor') as string
                      };

                      try {
                        if (editingCohort) {
                          await updateCohortAPI(editingCohort.id, data);
                          setToast({ message: 'Cohort updated successfully!', type: 'success' });
                        } else {
                          await createCohortAPI(data);
                          setToast({ message: 'Cohort created successfully!', type: 'success' });
                        }
                        handleCloseForm();
                      } catch (error) {
                        setToast({ 
                          message: error instanceof Error ? error.message : 'An error occurred', 
                          type: 'error' 
                        });
                      }
                    }}>
                      <div className="space-y-6">
                        <div className={styles.field}>
                          <label className={styles.label}>
                            Cohort Name
                            <span className="text-red-500 ml-1">*</span>
                          </label>
                          <input
                            type="text"
                            name="name"
                            defaultValue={editingCohort?.name || ''}
                            required
                            placeholder="Enter cohort name"
                            className={styles.input}
                          />
                        </div>

                        <div className={styles.field}>
                          <label className={styles.label}>
                            Description
                            <span className="text-red-500 ml-1">*</span>
                          </label>
                          <textarea
                            name="description"
                            defaultValue={editingCohort?.description || ''}
                            required
                            rows={3}
                            placeholder="Describe the cohort's purpose and goals"
                            className={`${styles.input} ${styles.textarea}`}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className={styles.field}>
                            <label className={styles.label}>
                              Start Date
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <input
                              type="date"
                              name="startDate"
                              defaultValue={editingCohort?.startDate || ''}
                              required
                              className={styles.input}
                            />
                          </div>

                          <div className={styles.field}>
                            <label className={styles.label}>
                              End Date
                              <span className="text-red-500 ml-1">*</span>
                            </label>
                            <input
                              type="date"
                              name="endDate"
                              defaultValue={editingCohort?.endDate || ''}
                              required
                              className={styles.input}
                            />
                          </div>
                        </div>

                        

                        
                      </div>

                      <div className="mt-8 flex justify-end space-x-3 pt-6 border-t border-gray-100">
                        <Buttons
                          type="button"
                          onClick={handleCloseForm}
                          className="px-6 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                        >
                          Cancel
                        </Buttons>
                        <Buttons
                          type="submit"
                          className="px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200"
                        >
                          {editingCohort ? 'Update Cohort' : 'Create Cohort'}
                        </Buttons>
                      </div>
                    </form>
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
                      <Buttons onClick={handleCloseDetails} className="text-gray-400 hover:text-gray-600">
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
                        onClick={handleCloseDetails}
                        className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Close
                      </Buttons>
                      <Buttons
                        onClick={() => {
                          handleCloseDetails();
                          handleEditCohort(selectedCohort);
                        }}
                        className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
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
      </PrivilegeGuard>
    </ProtectedRoute>
  );
}
