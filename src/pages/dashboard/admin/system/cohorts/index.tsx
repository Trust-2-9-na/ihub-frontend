import React, { useState, useEffect } from 'react';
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
import { fetchCohorts, transformCohortAPI, Cohort } from '../../../../../lib/api/cohorts';

export default function SystemAdminCohortsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [error, setError] = useState<string | null>(null);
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

  // Load cohorts from API
  const loadCohorts = async () => {
    setLoading(true);
    setError(null); // Clear previous errors
    try {
      console.log('📡 Fetching cohorts from API...');
      const response = await fetchCohorts(1, 100); // Fetch up to 100 cohorts
      
      if (response.data && response.data.cohorts) {
        // Transform API cohort data to internal format
        const transformedCohorts = response.data.cohorts.map(transformCohortAPI);
        setCohorts(transformedCohorts);
        console.log('✅ Cohorts loaded successfully:', transformedCohorts.length);
      } else {
        console.warn('⚠️ No cohorts data in response');
        setCohorts([]);
      }
    } catch (error) {
      console.error('❌ Error loading cohorts:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to load cohorts';
      setError(errorMessage);
      setToast({ 
        message: errorMessage, 
        type: 'error' 
      });
      setCohorts([]);
    } finally {
      setLoading(false);
    }
  };

  // Load cohorts on mount
  useEffect(() => {
    loadCohorts();
  }, []);

  const filteredCohorts = cohorts.filter(cohort => {
    const matchesSearch = searchTerm === '' || 
      cohort.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cohort.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cohort.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || cohort.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleRefresh = async () => {
    await loadCohorts();
    setToast({ message: 'Data refreshed successfully!', type: 'success' });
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
      case 'active': return 'bg-green-50 text-green-700 border border-green-200';
      case 'inactive': return 'bg-red-50 text-red-700 border border-red-200';
      case 'draft': return 'bg-yellow-50 text-yellow-700 border border-yellow-200';
      case 'completed': return 'bg-blue-50 text-blue-700 border border-blue-200';
      default: return 'bg-gray-50 text-gray-700 border border-gray-200';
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
          <div className="space-y-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            {/* Header */}
            <div className="rounded-2xl shadow-xl p-8 text-white" style={{ backgroundColor: '#0C1E74' }}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="bg-white/20 backdrop-blur-sm rounded-xl p-2">
                      <Shield className="h-8 w-8" />
                    </div>
                    <h1 className="text-3xl font-bold">Cohort Management</h1>
                  </div>
                  <p className="text-purple-100 text-base mt-2">
                    View and manage all cohort information and statistics
                  </p>
                </div>
                <div className="mt-6 sm:mt-0 flex space-x-3">
                  <Buttons
                    onClick={handleRefresh}
                    className="inline-flex items-center px-6 py-3 border border-white/30 rounded-xl shadow-lg text-sm font-semibold bg-white/10 backdrop-blur-sm hover:bg-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white/50"
                  >
                    <RefreshCw size={16} className="mr-2" />
                    Refresh
                  </Buttons>
                  <Buttons
                    onClick={() => setShowFilters(!showFilters)}
                    className={`inline-flex items-center px-6 py-3 border rounded-xl shadow-lg text-sm font-semibold backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white/50 ${
                      showFilters || hasActiveFilters
                        ? 'border-white/40 text-white bg-white/20 hover:bg-white/30'
                        : 'border-white/30 text-white bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    <Filter size={16} className="mr-2" />
                    Filters
                    {hasActiveFilters && (
                      <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/20 backdrop-blur-sm text-white">
                        Active
                      </span>
                    )}
                  </Buttons>
                </div>
              </div>
            </div>

            
            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-3 py-1 rounded-full">Total</span>
                  </div>
                  <h3 className="text-sm font-medium text-gray-600 mb-1">Total Cohorts</h3>
                  <p className="text-3xl font-bold text-gray-900">{cohorts.length}</p>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-4 shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                      <Activity className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-green-600 bg-green-100 px-3 py-1 rounded-full">Active</span>
                  </div>
                  <h3 className="text-sm font-medium text-gray-600 mb-1">Active Cohorts</h3>
                  <p className="text-3xl font-bold text-gray-900">
                    {cohorts.filter(c => c.status === 'active').length}
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-4 shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                      <Calendar className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-3 py-1 rounded-full">Members</span>
                  </div>
                  <h3 className="text-sm font-medium text-gray-600 mb-1">Total Members</h3>
                  <p className="text-3xl font-bold text-gray-900">
                    {cohorts.reduce((sum, c) => sum + c.memberCount, 0)}
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-4 shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-xs font-semibold text-orange-600 bg-orange-100 px-3 py-1 rounded-full">Capacity</span>
                  </div>
                  <h3 className="text-sm font-medium text-gray-600 mb-1">Max Capacity</h3>
                  <p className="text-3xl font-bold text-gray-900">
                    {cohorts.reduce((sum, c) => sum + c.maxMembers, 0)}
                  </p>
                </div>
              </div>
            </div>

            {/* Filters */}
            {showFilters && (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-in fade-in duration-300">
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Filter Cohorts</h3>
                    <div className="flex items-center space-x-3">
                      {hasActiveFilters && (
                        <Buttons
                          onClick={clearFilters}
                          className="inline-flex items-center px-4 py-2 border border-orange-200 rounded-lg text-sm font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 transition-colors duration-200"
                        >
                          <X size={16} className="mr-1" />
                          Clear All
                        </Buttons>
                      )}
                      <Buttons
                        onClick={() => setShowFilters(false)}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors duration-200"
                      >
                        <X size={16} className="mr-1" />
                        Close
                      </Buttons>
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Search Cohorts</label>
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Search by name, description, or department..."
                          className="pl-12 w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Status</label>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white"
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
              </div>
            )}

            {/* Cohorts Table */}
            <div className="bg-white shadow-xl rounded-2xl border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-gray-900 to-gray-800 px-8 py-6">
                <h3 className="text-xl font-bold text-white">Cohort Directory</h3>
                <p className="text-gray-300 mt-1 flex items-center gap-2">
                  <span>View-only access</span>
                  <span className="text-gray-500">•</span>
                  <span>{filteredCohorts.length} {filteredCohorts.length === 1 ? 'cohort' : 'cohorts'}</span>
                </p>
              </div>
              
              {loading ? (
                <div className="p-20 text-center">
                  <div className="inline-flex flex-col items-center">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-purple-200 rounded-full"></div>
                      <div className="absolute top-0 left-0 w-16 h-16 border-4 border-purple-600 rounded-full border-t-transparent animate-spin"></div>
                    </div>
                    <p className="text-gray-600 font-medium mt-6">Loading cohorts...</p>
                    <p className="text-sm text-gray-400 mt-2">Please wait while we fetch the data</p>
                  </div>
                </div>
              ) : error ? (
                <div className="p-20 text-center">
                  <div className="inline-flex flex-col items-center max-w-md">
                    <div className="bg-red-100 rounded-full p-4 mb-6">
                      <X size={48} className="text-red-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">Error Loading Cohorts</h3>
                    <p className="text-red-600 mb-8 px-4">{error}</p>
                    <Buttons
                      onClick={() => {
                        setError(null);
                        loadCohorts();
                      }}
                      className="inline-flex items-center px-6 py-3 border border-red-300 rounded-xl shadow-lg text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      <RefreshCw size={16} className="mr-2" />
                      Try Again
                    </Buttons>
                  </div>
                </div>
              ) : filteredCohorts.length === 0 ? (
                <div className="p-20 text-center">
                  <div className="inline-flex flex-col items-center max-w-md">
                    <div className="bg-gray-100 rounded-full p-6 mb-6">
                      <Users size={56} className="text-gray-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">No cohorts found</h3>
                    <p className="text-gray-600 mb-4">
                      {hasActiveFilters 
                        ? 'Try adjusting your search criteria or clearing the filters'
                        : 'No cohorts are currently available in the system'
                      }
                    </p>
                    {hasActiveFilters && (
                      <Buttons
                        onClick={clearFilters}
                        className="inline-flex items-center px-6 py-3 bg-purple-600 text-white rounded-xl shadow-lg text-sm font-semibold hover:bg-purple-700 transition-all duration-200 mt-2"
                      >
                        Clear Filters
                      </Buttons>
                    )}
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gradient-to-r from-gray-100 to-gray-50">
                      <tr>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Cohort</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Status</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Members</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Department</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Timeline</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Supervisor</th>
                        <th className="px-8 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {filteredCohorts.map((cohort, index) => (
                        <tr 
                          key={cohort.id} 
                          className="hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-blue-50/50 transition-all duration-200 border-l-4 border-transparent hover:border-purple-500 group"
                        >
                          <td className="px-8 py-5">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl flex items-center justify-center mr-3 group-hover:from-purple-200 group-hover:to-blue-200 transition-colors duration-200">
                                <Users className="h-5 w-5 text-purple-600" />
                              </div>
                              <div>
                                <div className="text-sm font-semibold text-gray-900 group-hover:text-purple-700 transition-colors duration-200">{cohort.name}</div>
                                <div className="text-sm text-gray-500 max-w-xs truncate mt-1">{cohort.description}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5 whitespace-nowrap">
                            <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold shadow-sm ${getStatusColor(cohort.status)}`}>
                              {cohort.status.charAt(0).toUpperCase() + cohort.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-8 py-5 whitespace-nowrap">
                            <div className="text-sm font-semibold text-gray-900 mb-2">
                              {cohort.memberCount} / {cohort.maxMembers}
                            </div>
                            <div className="w-32 bg-gray-200 rounded-full h-2.5 overflow-hidden">
                              <div 
                                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full transition-all duration-300 shadow-sm" 
                                style={{ 
                                  width: `${Math.min((cohort.memberCount / cohort.maxMembers) * 100, 100)}%` 
                                }}
                              ></div>
                            </div>
                          </td>
                          <td className="px-8 py-5 whitespace-nowrap">
                            <div className="inline-flex items-center px-3 py-1 rounded-lg bg-gray-100 text-sm font-medium text-gray-700">
                              {cohort.department}
                            </div>
                          </td>
                          <td className="px-8 py-5 whitespace-nowrap">
                            <div className="text-sm text-gray-900 space-y-1">
                              <div className="flex items-center text-gray-600">
                                <Calendar className="h-3.5 w-3.5 mr-1.5 text-purple-500" />
                                Start: {new Date(cohort.startDate).toLocaleDateString()}
                              </div>
                              <div className="flex items-center text-gray-600">
                                <Calendar className="h-3.5 w-3.5 mr-1.5 text-purple-500" />
                                End: {new Date(cohort.endDate).toLocaleDateString()}
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{cohort.supervisor}</div>
                          </td>
                          <td className="px-8 py-5 whitespace-nowrap text-right text-sm font-medium">
                            <Buttons
                              onClick={() => handleViewDetails(cohort)}
                              className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-semibold transition-all duration-200 shadow-sm hover:shadow-md"
                            >
                              <Eye size={16} className="mr-2" />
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
