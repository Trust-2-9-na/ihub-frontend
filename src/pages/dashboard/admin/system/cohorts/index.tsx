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
  Users,
  Calendar,
  Activity
} from 'lucide-react';

// Mock data for System Admin - Read-only cohort access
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
    mentors: 5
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
    mentors: 0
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
    mentors: 3
  }
];

export default function SystemAdminCohortsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Debug logging (development only)
  if (process.env.NODE_ENV === 'development') {
    console.log('SystemAdminCohortsPage - User:', user);
    console.log('SystemAdminCohortsPage - User adminType:', user?.adminType);
    console.log('SystemAdminCohortsPage - User role:', user?.role);
  }

  const filteredCohorts = mockCohorts.filter(cohort => {
    const matchesSearch = searchTerm === '' || 
      cohort.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cohort.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cohort.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || cohort.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setToast({ message: 'Data refreshed successfully!', type: 'success' });
    }, 1000);
  };

  const handleViewDetails = (cohort: any) => {
    setToast({ message: `Viewing details for ${cohort.name}`, type: 'info' });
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

  const hasActiveFilters = searchTerm !== '' || statusFilter !== 'all';

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard 
        privilegeId="cohort_read" 
        requireSystemAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Eye size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need System Admin privileges to access cohort information.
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
                    <h1 className="text-2xl font-bold text-gray-900">Cohort Information (Read-Only)</h1>
                    <p className="mt-1 text-sm text-gray-500">
                      View cohort information and statistics only - no editing capabilities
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
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Cohorts</p>
                    <p className="text-2xl font-semibold text-gray-900">{mockCohorts.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                    <Activity className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Active Cohorts</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {mockCohorts.filter(c => c.status === 'active').length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                    <Calendar className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Members</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {mockCohorts.reduce((sum, c) => sum + c.memberCount, 0)}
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
                      {mockCohorts.reduce((sum, c) => sum + c.maxMembers, 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            {showFilters && (
              <div className="bg-white shadow rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Filter Cohorts</h3>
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
                        placeholder="Search by name, description, or department..."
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

            {/* Cohorts Table */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Cohorts (Read-Only View)</h3>
                <p className="text-sm text-gray-500 mt-1">View-only access - editing and management features are disabled</p>
              </div>
              
              {loading ? (
                <div className="p-8 text-center">
                  <div className="inline-flex items-center">
                    <RefreshCw className="animate-spin h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-gray-600">Loading cohorts...</span>
                  </div>
                </div>
              ) : filteredCohorts.length === 0 ? (
                <div className="p-8 text-center">
                  <Users size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No cohorts found</h3>
                  <p className="text-gray-500 mb-4">
                    {hasActiveFilters 
                      ? 'Try adjusting your search criteria or filters'
                      : 'No cohorts are currently available'
                    }
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cohort</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Members</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timeline</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supervisor</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredCohorts.map((cohort) => (
                        <tr key={cohort.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{cohort.name}</div>
                              <div className="text-sm text-gray-500 max-w-xs truncate">{cohort.description}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(cohort.status)}`}>
                              {cohort.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {cohort.memberCount} / {cohort.maxMembers}
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ 
                                  width: `${Math.min((cohort.memberCount / cohort.maxMembers) * 100, 100)}%` 
                                }}
                              ></div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{cohort.department}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              <div>Start: {new Date(cohort.startDate).toLocaleDateString()}</div>
                              <div>End: {new Date(cohort.endDate).toLocaleDateString()}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{cohort.supervisor}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <Buttons
                              onClick={() => handleViewDetails(cohort)}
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
