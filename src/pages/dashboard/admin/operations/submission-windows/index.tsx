import React, { useState, useMemo, useCallback } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons/index';
import {
  UserCog,
  Calendar,
  Plus,
  Search,
  Filter,
  RefreshCw,
  X,
  CheckCircle,
  XCircle,
  Clock,
  BarChart2,
  Users,
  Edit,
  Trash2,
  Ban,
  Play,
  Eye
} from 'lucide-react';

// Mock data for cohorts
const mockCohorts = [
  { id: 'cohort-fall-2024', name: 'Fall 2024 Cohort', status: 'active' },
  { id: 'cohort-spring-2025', name: 'Spring 2025 Cohort', status: 'upcoming' },
  { id: 'cohort-summer-2024', name: 'Summer 2024 Cohort', status: 'completed' },
];

// Mock data for submission windows
interface SubmissionWindow {
  id: string;
  title: string;
  description: string;
  startDate: string;
  deadline: string;
  status: 'active' | 'inactive' | 'draft' | 'completed';
  cohortId: string;
  cohortName: string;
  maxSubmissions: number;
  currentSubmissions: number;
  requirements: string[];
  createdAt: string;
  updatedAt: string;
}

const initialMockWindows: SubmissionWindow[] = [
  {
    id: '1',
    title: 'Fall 2024 Submission Window',
    description: 'Main submission window for Fall 2024 cohort projects',
    startDate: '2024-09-01',
    deadline: '2024-12-15',
    status: 'active',
    cohortId: 'cohort-fall-2024',
    cohortName: 'Fall 2024 Cohort',
    maxSubmissions: 100,
    currentSubmissions: 25,
    requirements: [
      'Project proposal document',
      'Technical specifications',
      'Timeline and milestones',
      'Budget estimation'
    ],
    createdAt: '2024-08-01T10:00:00Z',
    updatedAt: '2024-08-01T10:00:00Z',
  },
  {
    id: '2',
    title: 'Spring 2025 Early Bird',
    description: 'Early submission for Spring 2025 cohort',
    startDate: '2025-01-15',
    deadline: '2025-03-30',
    status: 'draft',
    cohortId: 'cohort-spring-2025',
    cohortName: 'Spring 2025 Cohort',
    maxSubmissions: 80,
    currentSubmissions: 0,
    requirements: [
      'Initial project idea',
      'Team members list'
    ],
    createdAt: '2024-11-01T10:00:00Z',
    updatedAt: '2024-11-01T10:00:00Z',
  },
  {
    id: '3',
    title: 'Summer 2024 Final Submissions',
    description: 'Final project submissions for Summer 2024 cohort',
    startDate: '2024-07-01',
    deadline: '2024-08-15',
    status: 'completed',
    cohortId: 'cohort-summer-2024',
    cohortName: 'Summer 2024 Cohort',
    maxSubmissions: 50,
    currentSubmissions: 50,
    requirements: [
      'Final project report',
      'Presentation slides',
      'Code repository link'
    ],
    createdAt: '2024-06-01T10:00:00Z',
    updatedAt: '2024-08-15T18:00:00Z',
  },
];

interface WindowFilters {
  searchTerm?: string;
  status?: 'active' | 'inactive' | 'draft' | 'completed' | 'all';
  cohortId?: string;
}

export default function OperationsAdminSubmissionWindowsPage() {
  const { user } = useAuth();
  const [submissionWindows, setSubmissionWindows] = useState<SubmissionWindow[]>(initialMockWindows);
  const [filters, setFilters] = useState<WindowFilters>({ status: 'all' });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingWindow, setEditingWindow] = useState<SubmissionWindow | null>(null);
  const [selectedWindow, setSelectedWindow] = useState<SubmissionWindow | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedWindows, setSelectedWindows] = useState<string[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [loading, setLoading] = useState(false);

  // Debug logging
  console.log('OperationsAdminSubmissionWindowsPage - User:', user);
  console.log('OperationsAdminSubmissionWindowsPage - User adminType:', user?.adminType);
  console.log('OperationsAdminSubmissionWindowsPage - User role:', user?.role);

  const filteredWindows = useMemo(() => {
    return submissionWindows.filter(window => {
      const matchesSearch = filters.searchTerm
        ? (window.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
          window.description.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
          window.cohortName.toLowerCase().includes(filters.searchTerm.toLowerCase()))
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

  const handleCreateSubmissionWindow = useCallback((data: Omit<SubmissionWindow, 'id' | 'createdAt' | 'updatedAt' | 'currentSubmissions'>) => {
    setLoading(true);
    setTimeout(() => {
      const newWindow: SubmissionWindow = {
        ...data,
        id: (submissionWindows.length + 1).toString(),
        currentSubmissions: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setSubmissionWindows(prev => [...prev, newWindow]);
      setShowCreateForm(false);
      setToast({ message: 'Submission window created successfully!', type: 'success' });
      setLoading(false);
    }, 500);
  }, [submissionWindows]);

  const handleUpdateSubmissionWindow = useCallback((id: string, data: Partial<SubmissionWindow>) => {
    setLoading(true);
    setTimeout(() => {
      setSubmissionWindows(prev =>
        prev.map(window =>
          window.id === id ? { ...window, ...data, updatedAt: new Date().toISOString() } : window
        )
      );
      setEditingWindow(null);
      setShowCreateForm(false);
      setToast({ message: 'Submission window updated successfully!', type: 'success' });
      setLoading(false);
    }, 500);
  }, []);

  const handleDeleteSubmissionWindow = useCallback((id: string) => {
    setLoading(true);
    setTimeout(() => {
      setSubmissionWindows(prev => prev.filter(window => window.id !== id));
      setSelectedWindows(prev => prev.filter(windowId => windowId !== id));
      setToast({ message: 'Submission window deleted successfully!', type: 'success' });
      setLoading(false);
    }, 500);
  }, []);

  const handleBulkDeleteSubmissionWindows = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      setSubmissionWindows(prev => prev.filter(window => !selectedWindows.includes(window.id)));
      setSelectedWindows([]);
      setToast({ message: `${selectedWindows.length} windows deleted successfully!`, type: 'success' });
      setLoading(false);
    }, 500);
  }, [selectedWindows]);

  const handleToggleStatus = useCallback((id: string, currentStatus: SubmissionWindow['status']) => {
    setLoading(true);
    setTimeout(() => {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      setSubmissionWindows(prev =>
        prev.map(window =>
          window.id === id ? { ...window, status: newStatus, updatedAt: new Date().toISOString() } : window
        )
      );
      setToast({ message: `Window status changed to ${newStatus}!`, type: 'info' });
      setLoading(false);
    }, 300);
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
    setLoading(true);
    setFilters({ status: 'all' });
    setSelectedWindows([]);
    setTimeout(() => {
      setSubmissionWindows([...initialMockWindows]);
      setToast({ message: 'Submission windows refreshed!', type: 'info' });
      setLoading(false);
    }, 700);
  };

  const stats = useMemo(() => {
    const total = submissionWindows.length;
    const active = submissionWindows.filter(w => w.status === 'active').length;
    const totalSubmissions = submissionWindows.reduce((sum, w) => sum + w.currentSubmissions, 0);
    const maxCapacity = submissionWindows.reduce((sum, w) => sum + w.maxSubmissions, 0);
    return { total, active, totalSubmissions, maxCapacity };
  }, [submissionWindows]);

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
      case 'active': return <CheckCircle size={12} />;
      case 'inactive': return <XCircle size={12} />;
      case 'draft': return <Clock size={12} />;
      case 'completed': return <CheckCircle size={12} />;
      default: return <Clock size={12} />;
    }
  };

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
              {/* Header */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex items-center space-x-3">
                      <UserCog className="h-8 w-8 text-blue-600" />
                      <div>
                        <h1 className="text-2xl font-bold text-gray-900">Submission Windows Management</h1>
                        <p className="mt-1 text-sm text-gray-500">
                          Manage submission windows, schedules, and deadlines for all cohorts.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 sm:mt-0 flex space-x-3">
                    <Buttons
                      onClick={handleRefresh}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      disabled={loading}
                    >
                      <RefreshCw size={16} className="mr-2" />
                      Refresh
                    </Buttons>
                    <Buttons
                      onClick={() => { setEditingWindow(null); setShowCreateForm(true); }}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      disabled={loading}
                    >
                      <Plus size={16} className="mr-2" />
                      Create Window
                    </Buttons>
                  </div>
                </div>
              </div>

           

              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                      <Calendar size={20} className="text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <dt className="text-sm font-medium text-gray-500">Total Windows</dt>
                      <dd className="text-lg font-bold text-gray-900">{stats.total}</dd>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                      <CheckCircle size={20} className="text-green-600" />
                    </div>
                    <div className="ml-4">
                      <dt className="text-sm font-medium text-gray-500">Active Windows</dt>
                      <dd className="text-lg font-bold text-gray-900">{stats.active}</dd>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                      <Users size={20} className="text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <dt className="text-sm font-medium text-gray-500">Total Submissions</dt>
                      <dd className="text-lg font-bold text-gray-900">{stats.totalSubmissions}</dd>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-orange-100 rounded-md p-3">
                      <BarChart2 size={20} className="text-orange-600" />
                    </div>
                    <div className="ml-4">
                      <dt className="text-sm font-medium text-gray-500">Max Capacity</dt>
                      <dd className="text-lg font-bold text-gray-900">{stats.maxCapacity}</dd>
                    </div>
                  </div>
                </div>
              </div>

              {/* Filters and Bulk Actions */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex flex-col md:flex-row justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Filter & Manage Windows</h3>
                  
                  {/* Clear Filters Button */}
                  {(filters.searchTerm || filters.status !== 'all') && (
                  <div className="mt-4 md:mt-0">
                    <Buttons
                      onClick={() => setFilters({ status: 'all' })}
                      className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <X size={16} className="mr-1" /> Clear Filters
                    </Buttons>
                  </div>
                )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Search by title, description, cohort..."
                    className="col-span-2 p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    value={filters.searchTerm || ''}
                    onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                  />
                  <select
                    className="p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    value={filters.status || 'all'}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as any }))}
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                {selectedWindows.length > 0 && (
                    <div className="mt-8">
                      <Buttons
                        onClick={handleBulkDeleteSubmissionWindows}
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        disabled={loading}
                      >
                        <Trash2 size={16} className="mr-2" />
                        Delete Selected ({selectedWindows.length})
                      </Buttons>
                    </div>
                  )}
              </div>

              {/* Submission Windows Table */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">All Submission Windows</h3>
                  
                  {loading ? (
                    <div className="text-center py-10">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading windows...</p>
                    </div>
                  ) : filteredWindows.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                      No submission windows found matching your criteria.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              <input
                                type="checkbox"
                                className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out"
                                checked={selectedWindows.length === filteredWindows.length && filteredWindows.length > 0}
                                onChange={(e) => handleSelectAll(e.target.checked)}
                              />
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cohort</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submissions</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {filteredWindows.map((window) => (
                            <tr key={window.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                  type="checkbox"
                                  className="form-checkbox h-4 w-4 text-blue-600 transition duration-150 ease-in-out"
                                  checked={selectedWindows.includes(window.id)}
                                  onChange={(e) => handleSelectWindow(window.id, e.target.checked)}
                                />
                              </td>
                              <td className="px-6 py-4">
                                <div className="text-sm font-medium text-gray-900">{window.title}</div>
                                <div className="text-sm text-gray-500 line-clamp-1">{window.description}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {window.cohortName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {window.startDate} to {window.deadline}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{window.currentSubmissions} / {window.maxSubmissions}</div>
                                <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                                  <div
                                    className="bg-blue-600 h-2 rounded-full"
                                    style={{ width: `${(window.currentSubmissions / window.maxSubmissions) * 100}%` }}
                                  ></div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  window.status === 'active' ? 'bg-green-100 text-green-800' :
                                  window.status === 'inactive' ? 'bg-red-100 text-red-800' :
                                  window.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {getStatusIcon(window.status)}
                                  <span className="ml-1 capitalize">{window.status}</span>
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <div className="flex justify-end space-x-2">
                                  <Buttons onClick={() => handleViewDetails(window)} className="text-blue-600 hover:text-blue-900">
                                    <Eye size={16} />
                                  </Buttons>
                                  <Buttons onClick={() => handleEditWindow(window)} className="text-green-600 hover:text-green-900">
                                    <Edit size={16} />
                                  </Buttons>
                                  <Buttons onClick={() => {
                                    if (confirm(`Are you sure you want to delete "${window.title}"?`)) {
                                      handleDeleteSubmissionWindow(window.id);
                                    }
                                  }} className="text-red-600 hover:text-red-900">
                                    <Trash2 size={16} />
                                  </Buttons>
                                  <Buttons onClick={() => handleToggleStatus(window.id, window.status)} className="text-orange-600 hover:text-orange-900">
                                    {window.status === 'active' ? <Ban size={16} /> : <Play size={16} />}
                                  </Buttons>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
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
                  const cohortId = formData.get('cohortId') as string;
                  const cohortName = mockCohorts.find(c => c.id === cohortId)?.name || 'Unknown Cohort';
                  const data = {
                    title: formData.get('title') as string,
                    description: formData.get('description') as string,
                    startDate: formData.get('startDate') as string,
                    deadline: formData.get('deadline') as string,
                    status: formData.get('status') as SubmissionWindow['status'],
                    cohortId: cohortId,
                    cohortName: cohortName,
                    maxSubmissions: parseInt(formData.get('maxSubmissions') as string),
                    requirements: (formData.get('requirements') as string).split('\n').filter(req => req.trim() !== ''),
                  };
                  if (editingWindow) {
                    handleUpdateSubmissionWindow(editingWindow.id, data);
                  } else {
                    handleCreateSubmissionWindow(data);
                  }
                }}>
                  <div className="mb-4">
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      defaultValue={editingWindow?.title || ''}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      id="description"
                      name="description"
                      defaultValue={editingWindow?.description || ''}
                      rows={3}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                      required
                    ></textarea>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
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
                      <label htmlFor="deadline" className="block text-sm font-medium text-gray-700">Deadline</label>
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
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label htmlFor="cohortId" className="block text-sm font-medium text-gray-700">Cohort</label>
                      <select
                        id="cohortId"
                        name="cohortId"
                        defaultValue={editingWindow?.cohortId || ''}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                      >
                        <option value="">Select a cohort</option>
                        {mockCohorts.map(cohort => (
                          <option key={cohort.id} value={cohort.id}>{cohort.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="maxSubmissions" className="block text-sm font-medium text-gray-700">Max Submissions</label>
                      <input
                        type="number"
                        id="maxSubmissions"
                        name="maxSubmissions"
                        defaultValue={editingWindow?.maxSubmissions || 100}
                        min="1"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-4">
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                      id="status"
                      name="status"
                      defaultValue={editingWindow?.status || 'draft'}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                      required
                    >
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div className="mb-4">
                    <label htmlFor="requirements" className="block text-sm font-medium text-gray-700">Requirements (one per line)</label>
                    <textarea
                      id="requirements"
                      name="requirements"
                      defaultValue={editingWindow?.requirements.join('\n') || ''}
                      rows={4}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                      placeholder="Project proposal document&#10;Technical specifications&#10;Timeline and milestones&#10;Budget estimation"
                    ></textarea>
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
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedWindow.status)}`}>
                          {getStatusIcon(selectedWindow.status)}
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
                        {selectedWindow.requirements.map((req: string, index: number) => (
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
