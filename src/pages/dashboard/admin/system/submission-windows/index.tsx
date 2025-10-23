import React, { useState } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons/index';
import { 
  Shield, 
  Eye, 
  RefreshCw,
  Search,
  Filter,
  X,
  Calendar,
  FileText,
  Users,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';

// Mock data for System Admin - Read-only submission windows access
const mockSubmissionWindows = [
  {
    id: '1',
    title: 'Fall 2024 Submission Window',
    description: 'Main submission window for Fall 2024 cohort projects',
    status: 'active',
    startDate: '2024-09-01',
    deadline: '2024-12-15',
    cohortName: 'Fall 2024 Cohort',
    currentSubmissions: 25,
    maxSubmissions: 100,
    createdBy: 'Operations Admin',
    createdAt: '2024-08-01',
    requirements: [
      'Project proposal document',
      'Technical specifications',
      'Timeline and milestones',
      'Budget estimation'
    ]
  },
  {
    id: '2',
    title: 'Spring 2025 Early Submission',
    description: 'Early submission window for Spring 2025 cohort',
    status: 'inactive',
    startDate: '2025-01-15',
    deadline: '2025-04-30',
    cohortName: 'Spring 2025 Cohort',
    currentSubmissions: 0,
    maxSubmissions: 150,
    createdBy: 'Operations Admin',
    createdAt: '2024-08-01',
    requirements: [
      'Project proposal document',
      'Technical specifications',
      'Timeline and milestones',
      'Budget estimation',
      'Risk assessment'
    ]
  },
  {
    id: '3',
    title: 'Summer 2025 Research Window',
    description: 'Research-focused submission window for summer projects',
    status: 'draft',
    startDate: '2025-06-01',
    deadline: '2025-08-31',
    cohortName: 'Summer 2025 Cohort',
    currentSubmissions: 0,
    maxSubmissions: 75,
    createdBy: 'Operations Admin',
    createdAt: '2024-08-01',
    requirements: [
      'Research proposal',
      'Literature review',
      'Methodology',
      'Expected outcomes'
    ]
  }
];

export default function SystemAdminSubmissionWindowsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedWindow, setSelectedWindow] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Debug logging (development only)
  if (process.env.NODE_ENV === 'development') {
    console.log('SystemAdminSubmissionWindowsPage - User:', user);
    console.log('SystemAdminSubmissionWindowsPage - User adminType:', user?.adminType);
    console.log('SystemAdminSubmissionWindowsPage - User role:', user?.role);
  }

  const filteredWindows = mockSubmissionWindows.filter(window => {
    const matchesSearch = searchTerm === '' || 
      window.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      window.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      window.cohortName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || window.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setToast({ message: 'Data refreshed successfully!', type: 'success' });
    }, 1000);
  };

  const handleViewDetails = (window: any) => {
    setSelectedWindow(window);
    setShowDetailsModal(true);
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedWindow(null);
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

  const hasActiveFilters = searchTerm !== '' || statusFilter !== 'all';

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard 
        privilegeId="submission_windows" 
        requireSystemAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Calendar size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need System Admin privileges to access submission window information.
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
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center space-x-3">
                  <Shield className="h-8 w-8 text-purple-600" />
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Submission Windows (Read-Only)</h1>
                    <p className="mt-1 text-sm text-gray-500">
                      View submission window information and schedules only - no editing capabilities
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 flex space-x-3">
                <Buttons
                  onClick={handleRefresh}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <RefreshCw size={16} className="mr-2" />
                  Refresh
                </Buttons>
                <Buttons
                  onClick={() => setShowFilters(!showFilters)}
                  className={`inline-flex items-center px-4 py-2 border rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                    showFilters || hasActiveFilters
                      ? 'border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100'
                      : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  <Filter size={16} className="mr-2" />
                  Filters
                  {hasActiveFilters && (
                    <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Active
                    </span>
                  )}
                </Buttons>
              </div>
            </div>

           
           
            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
                    <Calendar className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Windows</p>
                    <p className="text-2xl font-semibold text-gray-900">{mockSubmissionWindows.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                    <CheckCircle className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Active Windows</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {mockSubmissionWindows.filter(w => w.status === 'active').length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                    <FileText className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Submissions</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {mockSubmissionWindows.reduce((sum, w) => sum + w.currentSubmissions, 0)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-orange-500 rounded-md p-3">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Max Capacity</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {mockSubmissionWindows.reduce((sum, w) => sum + w.maxSubmissions, 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            {showFilters && (
              <div className="bg-white shadow rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Filter Submission Windows</h3>
                  <div className="flex items-center space-x-2">
                    {hasActiveFilters && (
                      <Buttons
                        onClick={clearFilters}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                      >
                        <X size={16} className="mr-1" />
                        Clear All
                      </Buttons>
                    )}
                    <Buttons
                      onClick={() => setShowFilters(false)}
                      className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <X size={16} className="mr-1" />
                      Close
                    </Buttons>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by title, description, or cohort..."
                        className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="draft">Draft</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Submission Windows Table */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Submission Windows (Read-Only View)</h3>
                <p className="text-sm text-gray-500 mt-1">View-only access - editing and management features are disabled</p>
              </div>
              
              {loading ? (
                <div className="p-8 text-center">
                  <div className="inline-flex items-center">
                    <RefreshCw className="animate-spin h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-gray-600">Loading submission windows...</span>
                  </div>
                </div>
              ) : filteredWindows.length === 0 ? (
                <div className="p-8 text-center">
                  <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No submission windows found</h3>
                  <p className="text-gray-500 mb-4">
                    {hasActiveFilters 
                      ? 'Try adjusting your search criteria or filters'
                      : 'No submission windows are currently available'
                    }
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Window Details</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cohort</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timeline</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submissions</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created By</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredWindows.map((window) => (
                        <tr key={window.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{window.title}</div>
                              <div className="text-sm text-gray-500 max-w-xs truncate">{window.description}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{window.cohortName}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div>Start: {new Date(window.startDate).toLocaleDateString()}</div>
                              <div>Deadline: {new Date(window.deadline).toLocaleDateString()}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {window.currentSubmissions} / {window.maxSubmissions}
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ 
                                  width: `${Math.min((window.currentSubmissions / window.maxSubmissions) * 100, 100)}%` 
                                }}
                              ></div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(window.status)}`}>
                              {getStatusIcon(window.status)}
                              <span className="ml-1 capitalize">{window.status}</span>
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{window.createdBy}</div>
                            <div className="text-sm text-gray-500">{new Date(window.createdAt).toLocaleDateString()}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <Buttons
                              onClick={() => handleViewDetails(window)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <Eye size={16} className="mr-1" />
                              View Details
                            </Buttons>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Details Modal */}
            {showDetailsModal && selectedWindow && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900">Window Details</h3>
                      <Buttons onClick={handleCloseDetails} variant="text">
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
                          <label className="block text-sm font-medium text-gray-700">Created By</label>
                          <p className="text-sm text-gray-900">{selectedWindow.createdBy}</p>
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
                    
                    <div className="mt-6 flex justify-end">
                      <Buttons
                        onClick={handleCloseDetails}
                        className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Close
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
