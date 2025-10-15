import React, { useState, useMemo, useCallback } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons/index';
import { Header, Statistics, Filters, SubmissionWindowsTable } from '../../../../../sections/submission-windows-opsadmin';
import { useWindowManagement } from '../../../../../hooks/useWindowManagement';
import { ProposalWindow, WindowFilters as ApiWindowFilters } from '../../../../../types/window';
import { Calendar, X, CheckCircle } from 'lucide-react';


// Extended ProposalWindow interface for UI display
interface SubmissionWindow extends ProposalWindow {
  cohortName?: string;
  requirements?: string[];
  school?: string;
  program?: string;
  yearOfStudy?: string;
}

// Type alias to avoid conflicts with table component
type TableSubmissionWindow = SubmissionWindow;

interface WindowFilters {
  searchTerm?: string;
  status?: 'active' | 'inactive' | 'upcoming' | 'expired' | 'all';
  cohortId?: string;
}

export default function OperationsAdminSubmissionWindowsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<WindowFilters>({ status: 'all' });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingWindow, setEditingWindow] = useState<SubmissionWindow | null>(null);
  const [selectedWindow, setSelectedWindow] = useState<SubmissionWindow | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedWindows, setSelectedWindows] = useState<string[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Use the real API hook
  const {
    windows: apiWindows,
    loading,
    error,
    createWindow,
    updateWindow,
    deleteWindow,
    deleteWindows,
    archiveWindow,
    archiveWindows,
    refreshWindows
  } = useWindowManagement(filters as ApiWindowFilters);


  // Transform API windows to include UI-specific data
  const submissionWindows = useMemo(() => {
    return apiWindows.map(window => ({
      ...window,
      cohortName: window.cohortId || 'No Cohort Assigned',
      requirements: window.description ? [window.description] : []
    } as SubmissionWindow));
  }, [apiWindows]);

  const filteredWindows = useMemo(() => {
    return submissionWindows.filter(window => {
      const matchesSearch = filters.searchTerm
        ? (window.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
          (window.description || '').toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
          (window.cohortName || '').toLowerCase().includes(filters.searchTerm.toLowerCase()))
        : true;

      const matchesStatus = filters.status && filters.status !== 'all'
        ? window.status === filters.status
        : true;

      const matchesCohort = filters.cohortId
        ? window.cohortId === filters.cohortId
        : true;

      return matchesSearch && matchesStatus && matchesCohort;
    });
  }, [submissionWindows, filters]);

  const handleCreateSubmissionWindow = useCallback(async (data: Omit<SubmissionWindow, 'id' | 'createdAt' | 'updatedAt' | 'currentSubmissions'>) => {
    console.log('🚀 Creating submission window with data:', data);
    
    const success = await createWindow({
      title: data.title,
      startDate: data.startDate,
      deadline: data.deadline,
      school: data.school || undefined,
      program: data.program || undefined,
      yearOfStudy: data.yearOfStudy || undefined
    });

    if (success) {
      setShowCreateForm(false);
      setToast({ message: 'Submission window created successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to create submission window', type: 'error' });
    }
  }, [createWindow]);

  const handleUpdateSubmissionWindow = useCallback(async (id: string, data: Partial<SubmissionWindow>) => {
    const success = await updateWindow(id, {
      title: data.title || '',
      startDate: data.startDate || '',
      deadline: data.deadline || '',
      school: data.school || '',
      program: data.program || '',
      yearOfStudy: data.yearOfStudy || ''
    });

    if (success) {
      setEditingWindow(null);
      setShowCreateForm(false);
      setToast({ message: 'Submission window updated successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to update submission window', type: 'error' });
    }
  }, [updateWindow]);

  const handleDeleteSubmissionWindow = useCallback(async (id: string) => {
    const success = await deleteWindow(id);

    if (success) {
      setSelectedWindows(prev => prev.filter(windowId => windowId !== id));
      setToast({ message: 'Submission window deleted successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to delete submission window', type: 'error' });
    }
  }, [deleteWindow]);

  const handleBulkDeleteSubmissionWindows = useCallback(async () => {
    const success = await deleteWindows(selectedWindows);

    if (success) {
      setSelectedWindows([]);
      setToast({ message: `${selectedWindows.length} windows permanently deleted!`, type: 'success' });
    } else {
      setToast({ message: 'Failed to delete selected windows', type: 'error' });
    }
  }, [deleteWindows, selectedWindows]);

  const handleArchiveSubmissionWindow = useCallback(async (id: string) => {
    const success = await archiveWindow(id);

    if (success) {
      setSelectedWindows(prev => prev.filter(windowId => windowId !== id));
      setToast({ message: 'Window archived successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to archive window', type: 'error' });
    }
  }, [archiveWindow]);

  const handleBulkArchiveSubmissionWindows = useCallback(async () => {
    const success = await archiveWindows(selectedWindows);

    if (success) {
      setSelectedWindows([]);
      setToast({ message: `${selectedWindows.length} windows archived successfully!`, type: 'success' });
    } else {
      setToast({ message: 'Failed to archive selected windows', type: 'error' });
    }
  }, [archiveWindows, selectedWindows]);

  const handleToggleStatus = useCallback(async (id: string, currentStatus: SubmissionWindow['status']) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    // For now, just show a message since status toggle isn't implemented in the API
    setToast({ message: `Status toggle to ${newStatus} - API not implemented yet`, type: 'info' });
  }, []);

  const handleViewDetails = (window: SubmissionWindow) => {
    setSelectedWindow(window);
    setShowDetailsModal(true);
  };

  const handleEditWindow = (window: SubmissionWindow) => {
    setEditingWindow(window);
    setShowCreateForm(true);
  };

  const handleSelectWindow = (windowId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedWindows(prev => [...prev, windowId]);
    } else {
      setSelectedWindows(prev => prev.filter(id => id !== windowId));
    }
  };

  const handleSelectAll = (isSelected: boolean) => {
    if (isSelected) {
      setSelectedWindows(filteredWindows.map(window => window.id));
    } else {
      setSelectedWindows([]);
    }
  };

  const handleRefresh = () => {
    setFilters({ status: 'all' });
    setSelectedWindows([]);
    refreshWindows();
    setToast({ message: 'Submission windows refreshed!', type: 'info' });
  };

  const stats = useMemo(() => {
    const total = submissionWindows.length;
    const active = submissionWindows.filter(w => w.status === 'active').length;
    const totalSubmissions = submissionWindows.reduce((sum, w) => sum + (w.currentSubmissions || 0), 0);
    const maxCapacity = submissionWindows.reduce((sum, w) => sum + (w.maxSubmissions || 0), 0);
    return { total, active, totalSubmissions, maxCapacity };
  }, [submissionWindows]);


  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard
        privilegeId="submission_windows"
        requireOpsAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Calendar size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need Operations Admin privileges to access submission window management.
              </p>
              <p className="text-sm text-gray-500">
                Current user: {user?.username} | Role: {user?.role} | AdminType: {user?.adminType}
              </p>
            </div>
          </div>
        }
      >
        <DashboardLayout>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            <div className="space-y-6 p-6">
              <Header
                onRefresh={handleRefresh}
                onCreateWindow={() => { setEditingWindow(null); setShowCreateForm(true); }}
                loading={loading}
              />
              <Statistics stats={stats} />
              <Filters
                filters={filters as any}
                setFilters={setFilters as any}
                selectedWindows={selectedWindows}
                onBulkDelete={handleBulkDeleteSubmissionWindows}
                onBulkArchive={handleBulkArchiveSubmissionWindows}
                loading={loading}
              />
              <SubmissionWindowsTable
                windows={filteredWindows as any}
                loading={loading}
                selectedWindows={selectedWindows}
                onViewDetails={handleViewDetails as any}
                onEditWindow={handleEditWindow as any}
                onDeleteWindow={handleDeleteSubmissionWindow}
                onArchiveWindow={handleArchiveSubmissionWindow}
                onToggleStatus={handleToggleStatus as any}
                onSelectWindow={handleSelectWindow}
                onSelectAll={handleSelectAll}
              />
            </div>
          </div>

          {/* Create/Edit Window Modal */}
          {(showCreateForm || editingWindow) && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex justify-center items-center">
              <div className="bg-white p-8 rounded-lg shadow-xl max-w-lg w-full m-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {editingWindow ? 'Edit Submission Window' : 'Create New Submission Window'}
                </h3>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  
                  // Helper function to convert empty strings to undefined
                  const getValue = (value: string | null) => {
                    return value && value.trim() !== '' ? value : undefined;
                  };
                  
                  const data = {
                    title: formData.get('title') as string,
                    startDate: formData.get('startDate') as string,
                    deadline: formData.get('deadline') as string,
                    school: getValue(formData.get('school') as string),
                    program: getValue(formData.get('program') as string),
                    yearOfStudy: getValue(formData.get('yearOfStudy') as string),
                    status: 'upcoming' as const,
                    cohortId: '',
                    createdBy: user?.username || 'Unknown User',
                  };
                  
                  console.log('📝 Form data being submitted:', data);
                  
                  if (editingWindow) {
                    handleUpdateSubmissionWindow(editingWindow.id, data);
                  } else {
                    handleCreateSubmissionWindow(data);
                  }
                }}>
                  <div className="mb-4">
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title *</label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      defaultValue={editingWindow?.title || ''}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date *</label>
                      <input
                        type="date"
                        id="startDate"
                        name="startDate"
                        defaultValue={editingWindow?.startDate || ''}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="deadline" className="block text-sm font-medium text-gray-700">Deadline *</label>
                      <input
                        type="date"
                        id="deadline"
                        name="deadline"
                        defaultValue={editingWindow?.deadline || ''}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-4">Filter Details</p>

                    {/*hidden inputs for filter details*/}
                    <div>
                    <div className="mb-4">
                      <label htmlFor="school" className="block text-sm font-medium text-gray-700">School</label>
                      <input
                        type="text"
                        id="school"
                        name="school"
                        defaultValue={editingWindow?.school || ''}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                      />
                    </div>
                    <div className="mb-4">
                      <label htmlFor="program" className="block text-sm font-medium text-gray-700">Program</label>
                      <input
                        type="text"
                        id="program"
                        name="program"
                        defaultValue={editingWindow?.program || ''}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                      />
                    </div>
                      <div className="mb-4">
                        <label htmlFor="yearOfStudy" className="block text-sm font-medium text-gray-700">Year of Study</label>
                        <input
                          type="text"
                          id="yearOfStudy"
                          name="yearOfStudy"
                          defaultValue={editingWindow?.yearOfStudy || ''}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                          placeholder="e.g., 1st Year, 2nd Year, etc."
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3">
                    <Buttons
                      type="button"
                      onClick={() => { setShowCreateForm(false); setEditingWindow(null); }}
                      className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancel
                    </Buttons>
                    <Buttons
                      type="submit"
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                    >
                      {editingWindow ? 'Update Window' : 'Create Window'}
                    </Buttons>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Details Modal */}
          {showDetailsModal && selectedWindow && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Window Details</h3>
                    <Buttons onClick={() => { setShowDetailsModal(false); setSelectedWindow(null); }} className="text-gray-400 hover:text-gray-600">
                      <X size={20} />
                    </Buttons>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{selectedWindow.title}</h4>
                      <p className="text-gray-600 mt-1">{selectedWindow.description}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Cohort</label>
                        <p className="text-sm text-gray-900">{selectedWindow.cohortName}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Status</label>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${selectedWindow.status === 'active' ? 'bg-green-100 text-green-800' :
                          selectedWindow.status === 'inactive' ? 'bg-red-100 text-red-800' :
                            selectedWindow.status === 'upcoming' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                          }`}>
                          <CheckCircle size={12} />
                          <span className="ml-1 capitalize">{selectedWindow.status}</span>
                        </span>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Start Date</label>
                        <p className="text-sm text-gray-900">{new Date(selectedWindow.startDate).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Deadline</label>
                        <p className="text-sm text-gray-900">{new Date(selectedWindow.deadline).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Submissions</label>
                        <p className="text-sm text-gray-900">{selectedWindow.currentSubmissions} / {selectedWindow.maxSubmissions}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Created</label>
                        <p className="text-sm text-gray-900">{new Date(selectedWindow.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Requirements</label>
                      <ul className="list-disc list-inside text-sm text-gray-900 space-y-1">
                        {(selectedWindow.requirements || []).map((req: string, index: number) => (
                          <li key={index}>{req}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end space-x-3">
                    <Buttons
                      onClick={() => { setShowDetailsModal(false); setSelectedWindow(null); }}
                      className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Close
                    </Buttons>
                    <Buttons
                      onClick={() => {
                        setShowDetailsModal(false);
                        setSelectedWindow(null);
                        handleEditWindow(selectedWindow);
                      }}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                    >
                      Edit Window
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
        </DashboardLayout>
      </PrivilegeGuard>
    </ProtectedRoute>
  );
}
