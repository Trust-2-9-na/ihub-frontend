import React, { useState } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Header, Statistics, Filters, CohortsTable } from '../../../../../sections/cohort-opsadmin';
import { Users, X, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Buttons } from '../../../../../components/buttons';

// Mock data for Operations Admin - Full cohort management access
const mockCohorts = [
  {
    id: '1',
    name: 'Fall 2024 Cohort',
    description: 'Main cohort for Fall 2024 semester projects',
    status: 'active',
    memberCount: 25,
    maxMembers: 30,
    startDate: '2024-09-01',
    endDate: '2024-12-15',
    department: 'Computer Science',
    supervisor: 'Dr. Jane Smith',
    students: 20,
    mentors: 5,
    createdAt: '2024-08-01',
    updatedAt: '2024-10-01'
  },
  {
    id: '2',
    name: 'Spring 2025 Cohort',
    description: 'Early cohort for Spring 2025 semester',
    status: 'draft',
    memberCount: 0,
    maxMembers: 35,
    startDate: '2025-01-15',
    endDate: '2025-04-30',
    department: 'Engineering',
    supervisor: 'Dr. Bob Johnson',
    students: 0,
    mentors: 0,
    createdAt: '2024-08-01',
    updatedAt: '2024-08-01'
  },
  {
    id: '3',
    name: 'Summer 2025 Research Cohort',
    description: 'Research-focused cohort for summer projects',
    status: 'inactive',
    memberCount: 15,
    maxMembers: 20,
    startDate: '2025-06-01',
    endDate: '2025-08-31',
    department: 'Mathematics',
    supervisor: 'Dr. Alice Brown',
    students: 12,
    mentors: 3,
    createdAt: '2024-08-01',
    updatedAt: '2024-09-15'
  }
];

const mockSupervisors = [
  { id: '1', name: 'Dr. Jane Smith', email: 'jane.smith@university.edu', department: 'Computer Science' },
  { id: '2', name: 'Dr. Bob Johnson', email: 'bob.johnson@university.edu', department: 'Engineering' },
  { id: '3', name: 'Dr. Alice Brown', email: 'alice.brown@university.edu', department: 'Mathematics' }
];

const mockStudents = [
  { id: '1', name: 'John Doe', email: 'john.doe@university.edu', year: 'Senior' },
  { id: '2', name: 'Jane Student', email: 'jane.student@university.edu', year: 'Junior' },
  { id: '3', name: 'Bob Learner', email: 'bob.learner@university.edu', year: 'Senior' }
];

export default function OperationsAdminCohortsPage() {
  const { user } = useAuth();
  const [cohorts, setCohorts] = useState(mockCohorts);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCohort, setEditingCohort] = useState<any>(null);
  const [selectedCohort, setSelectedCohort] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Debug logging
  console.log('OperationsAdminCohortsPage - User:', user);
  console.log('OperationsAdminCohortsPage - User adminType:', user?.adminType);
  console.log('OperationsAdminCohortsPage - User role:', user?.role);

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

  const handleDeleteCohort = (cohortId: string) => {
    if (window.confirm('Are you sure you want to delete this cohort?')) {
      setCohorts(prev => prev.filter(c => c.id !== cohortId));
      setToast({ message: 'Cohort deleted successfully', type: 'success' });
    }
  };

  const handleToggleStatus = (cohortId: string) => {
    setCohorts(prev => prev.map(c =>
      c.id === cohortId
        ? {
          ...c,
          status: c.status === 'active' ? 'inactive' : 'active',
          updatedAt: new Date().toISOString()
        }
        : c
    ));
    setToast({ message: 'Cohort status updated successfully', type: 'success' });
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
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 1000);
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
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900">
                        {editingCohort ? 'Edit Cohort' : 'Create New Cohort'}
                      </h3>
                      <Buttons onClick={handleCloseForm} className="text-gray-400 hover:text-gray-600">
                        <X size={20} />
                      </Buttons>
                    </div>

                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.target as HTMLFormElement);
                      const data = {
                        name: formData.get('name') as string,
                        description: formData.get('description') as string,
                        startDate: formData.get('startDate') as string,
                        endDate: formData.get('endDate') as string,
                        department: formData.get('department') as string,
                        maxMembers: parseInt(formData.get('maxMembers') as string),
                        supervisor: formData.get('supervisor') as string
                      };

                      if (editingCohort) {
                        setCohorts(prev => prev.map(c =>
                          c.id === editingCohort.id
                            ? { ...c, ...data, updatedAt: new Date().toISOString() }
                            : c
                        ));
                        setToast({ message: 'Cohort updated successfully!', type: 'success' });
                      } else {
                        const newCohort = {
                          id: Date.now().toString(),
                          ...data,
                          status: 'draft',
                          memberCount: 0,
                          students: 0,
                          mentors: 0,
                          createdAt: new Date().toISOString(),
                          updatedAt: new Date().toISOString()
                        };
                        setCohorts(prev => [newCohort, ...prev]);
                        setToast({ message: 'Cohort created successfully!', type: 'success' });
                      }

                      handleCloseForm();
                    }}>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                          <input
                            type="text"
                            name="name"
                            defaultValue={editingCohort?.name || ''}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                          <textarea
                            name="description"
                            defaultValue={editingCohort?.description || ''}
                            required
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                            <input
                              type="date"
                              name="startDate"
                              defaultValue={editingCohort?.startDate || ''}
                              required
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                            <input
                              type="date"
                              name="endDate"
                              defaultValue={editingCohort?.endDate || ''}
                              required
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                            <input
                              type="text"
                              name="department"
                              defaultValue={editingCohort?.department || ''}
                              required
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Max Members</label>
                            <input
                              type="number"
                              name="maxMembers"
                              defaultValue={editingCohort?.maxMembers || 30}
                              min="1"
                              required
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Supervisor</label>
                          <select
                            name="supervisor"
                            defaultValue={editingCohort?.supervisor || ''}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select a supervisor</option>
                            {mockSupervisors.map(supervisor => (
                              <option key={supervisor.id} value={supervisor.name}>{supervisor.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="mt-6 flex justify-end space-x-3">
                        <Buttons
                          type="button"
                          onClick={handleCloseForm}
                          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                        >
                          Cancel
                        </Buttons>
                        <Buttons
                          type="submit"
                          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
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
