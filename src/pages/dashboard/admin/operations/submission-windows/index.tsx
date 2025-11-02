import React, { useState, useMemo, useCallback } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons/index';
import { TextInput } from '../../../../../components/inputs';
import { Header, Statistics, Filters, SubmissionWindowsTable } from '../../../../../sections/submission-windows-opsadmin';
import { useWindowManagement } from '../../../../../hooks/useWindowManagement';
import { ProposalWindow, WindowFilters as ApiWindowFilters } from '../../../../../types/window';
import { Calendar, X, CheckCircle, Plus, Edit3 } from 'lucide-react';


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
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    startDate: '',
    deadline: '',
    school: '',
    program: '',
    yearOfStudy: ''
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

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

  // Form validation
  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }
    if (!formData.startDate) {
      errors.startDate = 'Start date is required';
    }
    if (!formData.deadline) {
      errors.deadline = 'Deadline is required';
    }
    
    // Date validation
    if (formData.startDate && formData.deadline) {
      const startDate = new Date(formData.startDate);
      const deadline = new Date(formData.deadline);
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to start of day for comparison
      
      if (startDate >= deadline) {
        errors.deadline = 'Deadline must be after start date';
      }
      
      if (startDate < today) {
        errors.startDate = 'Start date cannot be in the past';
      }
      
      if (deadline < today) {
        errors.deadline = 'Deadline cannot be in the past';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Real-time validation for date fields
  const validateDateField = (field: 'startDate' | 'deadline', value: string) => {
    const errors = { ...formErrors };
    
    if (field === 'startDate') {
      if (!value) {
        errors.startDate = 'Start date is required';
      } else {
        const startDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (startDate < today) {
          errors.startDate = 'Start date cannot be in the past';
        } else {
          delete errors.startDate;
        }
        
        // Check deadline relationship
        if (formData.deadline) {
          const deadline = new Date(formData.deadline);
          if (startDate >= deadline) {
            errors.deadline = 'Deadline must be after start date';
          } else {
            delete errors.deadline;
          }
        }
      }
    }
    
    if (field === 'deadline') {
      if (!value) {
        errors.deadline = 'Deadline is required';
      } else {
        const deadline = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (deadline < today) {
          errors.deadline = 'Deadline cannot be in the past';
        } else {
          delete errors.deadline;
        }
        
        // Check start date relationship
        if (formData.startDate) {
          const startDate = new Date(formData.startDate);
          if (startDate >= deadline) {
            errors.deadline = 'Deadline must be after start date';
          } else {
            delete errors.deadline;
          }
        }
      }
    }
    
    setFormErrors(errors);
  };

  // Reset form when modal opens/closes
  const resetForm = () => {
    setFormData({
      title: '',
      startDate: '',
      deadline: '',
      school: '',
      program: '',
      yearOfStudy: ''
    });
    setFormErrors({});
  };

  const handleCreateSubmissionWindow = useCallback(async () => {
    if (!validateForm()) return;
    
    console.log('🚀 Creating submission window with data:', formData);
    
    const success = await createWindow({
      title: formData.title,
      startDate: formData.startDate,
      deadline: formData.deadline,
      school: formData.school || undefined,
      program: formData.program || undefined,
      yearOfStudy: formData.yearOfStudy || undefined
    });

    if (success) {
      setShowCreateForm(false);
      resetForm();
      setToast({ message: 'Submission window created successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to create submission window', type: 'error' });
    }
  }, [createWindow, formData]);

  const handleUpdateSubmissionWindow = useCallback(async () => {
    if (!editingWindow || !validateForm()) return;
    
    const success = await updateWindow(editingWindow.id, {
      title: formData.title,
      startDate: formData.startDate,
      deadline: formData.deadline,
      school: formData.school || '',
      program: formData.program || '',
      yearOfStudy: formData.yearOfStudy || ''
    });

    if (success) {
      setEditingWindow(null);
      setShowCreateForm(false);
      resetForm();
      setToast({ message: 'Submission window updated successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to update submission window', type: 'error' });
    }
  }, [updateWindow, editingWindow, formData]);

  const handleOpenCreateModal = () => {
    resetForm();
    setEditingWindow(null);
    setShowCreateForm(true);
  };

  const handleOpenEditModal = (window: SubmissionWindow) => {
    setFormData({
      title: window.title,
      startDate: window.startDate,
      deadline: window.deadline,
      school: window.school || '',
      program: window.program || '',
      yearOfStudy: window.yearOfStudy || ''
    });
    setFormErrors({});
    setEditingWindow(window);
    setShowCreateForm(true);
  };

  const handleCloseModal = () => {
    setShowCreateForm(false);
    setEditingWindow(null);
    resetForm();
  };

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
    handleOpenEditModal(window);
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
                onCreateWindow={handleOpenCreateModal}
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
            <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex justify-center items-center p-4">
              <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Modal Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      {editingWindow ? (
                        <Edit3 className="w-6 h-6 text-blue-600" />
                      ) : (
                        <Plus className="w-6 h-6 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                  {editingWindow ? 'Edit Submission Window' : 'Create New Submission Window'}
                </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {editingWindow ? 'Update the submission window details' : 'Set up a new submission window for proposals'}
                      </p>
                    </div>
                  </div>
                  <Buttons
                    onClick={handleCloseModal}
                    variant="contained"
                    color="error"
                    size="medium"
                    className="p-2"
                  >
                    <X size={20} />
                  </Buttons>
                </div>

                {/* Modal Body */}
                <div className="p-6 space-y-6">
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <h4 className="text-lg font-semibold text-gray-900">Basic Information</h4>
                    </div>
                    
                    <TextInput
                      label="Window Title"
                      name="title"
                      value={formData.title}
                      onChange={(value) => setFormData(prev => ({ ...prev, title: value }))}
                      placeholder="Enter submission window title"
                      required
                      error={formErrors.title}
                      helperText="Choose a clear and descriptive title for this submission window"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="input-container">
                        <label htmlFor="startDate" className="input-label">
                          Start Date<span className="input-label-required">*</span>
                        </label>
                        <div className="input-wrapper">
                          <input
                            id="startDate"
                            name="startDate"
                            type="date"
                            value={formData.startDate}
                            min={new Date().toISOString().split('T')[0]}
                            onChange={(e) => {
                              const value = e.target.value;
                              setFormData(prev => ({ ...prev, startDate: value }));
                              validateDateField('startDate', value);
                            }}
                            required
                            className={`input-field ${formErrors.startDate ? 'input-field-error' : 'input-field-default'}`}
                          />
                        </div>
                        {formErrors.startDate && (
                          <div className="input-message-container">
                            <div className="input-error-message">
                              <span className="input-error-text">{formErrors.startDate}</span>
                            </div>
                          </div>
                        )}
                        {!formErrors.startDate && (
                          <div className="input-message-container">
                            <div className="input-helper-text">When submissions will open</div>
                          </div>
                        )}
                      </div>
                      <div className="input-container">
                        <label htmlFor="deadline" className="input-label">
                          Deadline<span className="input-label-required">*</span>
                        </label>
                        <div className="input-wrapper">
                          <input
                            id="deadline"
                            name="deadline"
                            type="date"
                            value={formData.deadline}
                            min={formData.startDate || new Date().toISOString().split('T')[0]}
                            onChange={(e) => {
                              const value = e.target.value;
                              setFormData(prev => ({ ...prev, deadline: value }));
                              validateDateField('deadline', value);
                            }}
                            required
                            className={`input-field ${formErrors.deadline ? 'input-field-error' : 'input-field-default'}`}
                          />
                        </div>
                        {formErrors.deadline && (
                          <div className="input-message-container">
                            <div className="input-error-message">
                              <span className="input-error-text">{formErrors.deadline}</span>
                            </div>
                          </div>
                        )}
                        {!formErrors.deadline && (
                          <div className="input-message-container">
                            <div className="input-helper-text">When submissions will close</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Filter Details */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <h4 className="text-lg font-semibold text-gray-900">Filter Details</h4>
                      <span className="text-sm text-gray-500">(Optional)</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <TextInput
                        label="School"
                        name="school"
                        value={formData.school}
                        onChange={(value) => setFormData(prev => ({ ...prev, school: value }))}
                        placeholder="e.g., School of Engineering"
                        helperText="Target specific school or department"
                      />
                      <TextInput
                        label="Program"
                        name="program"
                        value={formData.program}
                        onChange={(value) => setFormData(prev => ({ ...prev, program: value }))}
                        placeholder="e.g., Computer Science"
                        helperText="Target specific program or major"
                      />
                    </div>
                    
                    <TextInput
                      label="Year of Study"
                          name="yearOfStudy"
                      value={formData.yearOfStudy}
                      onChange={(value) => setFormData(prev => ({ ...prev, yearOfStudy: value }))}
                          placeholder="e.g., 1st Year, 2nd Year, etc."
                      helperText="Target specific year level of students"
                        />
                      </div>
                    </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-xl">
                    <Buttons
                      type="button"
                    onClick={handleCloseModal}
                    variant="contained"
                    color="error"
                    size="medium"
                    >
                      Cancel
                    </Buttons>
                    <Buttons
                    type="button"
                    onClick={editingWindow ? handleUpdateSubmissionWindow : handleCreateSubmissionWindow}
                    variant="contained"
                    color="primary"
                    size="medium"
                    disabled={loading}
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>{editingWindow ? 'Updating...' : 'Creating...'}</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        {editingWindow ? <Edit3 size={16} /> : <Plus size={16} />}
                        <span>{editingWindow ? 'Update Window' : 'Create Window'}</span>
                      </div>
                    )}
                    </Buttons>
                  </div>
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
                    <Buttons 
                      onClick={() => { setShowDetailsModal(false); setSelectedWindow(null); }} 
                      variant="contained" 
                      color="primary" 
                      size="medium"
                    >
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
                      variant="contained"
                      color="primary"
                      size="medium"
                    >
                      Close
                    </Buttons>
                    <Buttons
                      onClick={() => {
                        setShowDetailsModal(false);
                        setSelectedWindow(null);
                        handleEditWindow(selectedWindow);
                      }}
                      variant="contained"
                      color="primary"
                      size="medium"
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
