import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons/index';
import { adminActivityLogsApi, AuditLog } from '../../../../../lib/api/activity-logs';
import { 
  Shield, 
  Activity, 
  RefreshCw,
  Search,
  Filter,
  Calendar,
  User,
  Clock,
  X
} from 'lucide-react';

// Interface for transformed log data that matches component expectations
interface TransformedLog {
  id: string;
  timestamp: string;
  userId: string | number;
  userName: string;
  userRole: string;
  action: string;
  description: string;
  ipAddress: string;
  userAgent: string;
  status: string;
  details: Record<string, any>;
}

export default function SystemAdminLogsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<TransformedLog[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Debug logging (development only)
  if (process.env.NODE_ENV === 'development') {
    console.log('SystemAdminLogsPage - User:', user);
    console.log('SystemAdminLogsPage - User adminType:', user?.adminType);
    console.log('SystemAdminLogsPage - User role:', user?.role);
  }

  // Transform API audit log to component's expected format
  const transformAuditLog = (auditLog: AuditLog): TransformedLog => {
    const description = auditLog?.description ?? '';
    const action = auditLog?.action ?? 'unknown_action';
    const ip = auditLog?.ip_address ?? '';
    const ua = auditLog?.user_agent ?? '';

    // Infer status from description keywords
    let status = 'success';
    const descLower = description.toLowerCase();
    if (descLower.includes('failed') || descLower.includes('error') || descLower.includes('invalid')) {
      status = 'failed';
    } else if (descLower.includes('warning')) {
      status = 'warning';
    } else if (descLower.includes('info')) {
      status = 'info';
    }

    // Infer user role from action or description
    let userRole = 'user';
    const actionLower = action.toLowerCase();
    if (actionLower.includes('admin') || descLower.includes('admin')) {
      userRole = 'admin';
    } else if (actionLower.includes('student') || descLower.includes('student')) {
      userRole = 'student';
    } else if (actionLower.includes('supervisor') || descLower.includes('supervisor')) {
      userRole = 'supervisor';
    } else if (actionLower.includes('mentor') || descLower.includes('mentor')) {
      userRole = 'mentor';
    }

    return {
      id: String(auditLog?.id ?? ''),
      timestamp: auditLog?.created_at ?? new Date().toISOString(),
      userId: auditLog?.user_id ?? '',
      userName: `User ${auditLog?.user_id ?? ''}`,
      userRole,
      action,
      description,
      ipAddress: ip,
      userAgent: ua,
      status,
      details: {}
    };
  };

  // Load logs from API
  const loadLogs = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await adminActivityLogsApi.getAuditLogs();
      
      if (response.success && response.data && response.data.logs) {
        // Transform API logs to component's expected format
        const transformedLogs = response.data.logs.map(transformAuditLog);
        setLogs(transformedLogs);
        setToast({ 
          message: response.message || 'Activity logs loaded successfully!', 
          type: 'success' 
        });
      } else {
        throw new Error(response.message || 'Failed to load activity logs');
      }
    } catch (err: any) {
      console.error('Failed to load logs:', err);
      setError(err.message || 'Failed to load activity logs');
      setToast({ message: 'Failed to load activity logs', type: 'error' });
      setLogs([]); // Clear logs on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleRefresh = () => {
    loadLogs();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-50 text-green-700 border border-green-200';
      case 'failed': return 'bg-red-50 text-red-700 border border-red-200';
      case 'warning': return 'bg-yellow-50 text-yellow-700 border border-yellow-200';
      case 'info': return 'bg-blue-50 text-blue-700 border border-blue-200';
      default: return 'bg-gray-50 text-gray-700 border border-gray-200';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'student': return 'bg-blue-100 text-blue-800';
      case 'supervisor': return 'bg-purple-100 text-purple-800';
      case 'mentor': return 'bg-orange-100 text-orange-800';
      case 'admin': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'login': return <User size={16} className="text-blue-600" />;
      case 'user_create': return <User size={16} className="text-green-600" />;
      case 'proposal_submit': return <Activity size={16} className="text-purple-600" />;
      case 'cohort_update': return <Activity size={16} className="text-orange-600" />;
      default: return <Activity size={16} className="text-gray-600" />;
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setActionFilter('all');
    setDateFilter('all');
  };

  const hasActiveFilters = searchTerm !== '' || statusFilter !== 'all' || actionFilter !== 'all' || dateFilter !== 'all';

  // Filter logs based on search and filters
  const filteredLogs = logs.filter(log => {
    const matchesSearch = searchTerm === '' || 
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    
    // Date filtering (simplified - you might want to implement more sophisticated date filtering)
    const matchesDate = dateFilter === 'all' || true; // TODO: Implement date filtering
    
    return matchesSearch && matchesStatus && matchesAction && matchesDate;
  });

  const uniqueActions = [...new Set(logs.map(log => log.action))];

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard 
        privilegeId="system_admin_access" 
        requireSystemAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Shield size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need System Admin privileges to access activity logs.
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
                  <Activity className="h-8 w-8 text-purple-600" />
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">System Activity Logs</h1>
                    <p className="mt-1 text-sm text-gray-500">
                      Monitor all system activities and user actions
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 flex space-x-3">
                <Buttons
                  onClick={handleRefresh}
                  disabled={loading}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </Buttons>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                <div className="flex-1 max-w-lg">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      placeholder="Search logs by user, action, or description..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Buttons
                    onClick={() => setShowFilters(!showFilters)}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <Filter size={16} className="mr-2" />
                    Filters
                  </Buttons>
                  
                  {hasActiveFilters && (
                    <Buttons
                      onClick={clearFilters}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <X size={16} className="mr-2" />
                      Clear
                    </Buttons>
                  )}
                </div>
              </div>

              {/* Advanced Filters */}
              {showFilters && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="all">All Status</option>
                        <option value="success">Success</option>
                        <option value="failed">Failed</option>
                        <option value="warning">Warning</option>
                        <option value="info">Info</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Action</label>
                      <select
                        value={actionFilter}
                        onChange={(e) => setActionFilter(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="all">All Actions</option>
                        {uniqueActions.map(action => (
                          <option key={action} value={action}>
                            {action.replace('_', ' ').toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                      <select
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="all">All Time</option>
                        <option value="today">Today</option>
                        <option value="week">This Week</option>
                        <option value="month">This Month</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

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

            {/* Activity Logs Table */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">
                    Activity Logs ({filteredLogs.length})
                  </h3>
                  <div className="text-sm text-gray-500">
                    Showing {filteredLogs.length} of {logs.length} logs
                  </div>
                </div>
              </div>
              
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <RefreshCw size={48} className="mx-auto text-blue-500 mb-4 animate-spin" />
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Activity Logs</h2>
                    <p className="text-gray-600">Please wait while we fetch the latest activity logs...</p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          <div className="flex items-center">
                            <Clock size={16} className="mr-2" />
                            Timestamp
                          </div>
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          <div className="flex items-center">
                            <User size={16} className="mr-2" />
                            User
                          </div>
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          <div className="flex items-center">
                            <Activity size={16} className="mr-2" />
                            Action
                          </div>
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex items-center">
                              <Calendar size={16} className="mr-2 text-gray-400" />
                              <div>
                                <div className="font-medium">
                                  {new Date(log.timestamp).toLocaleDateString()}
                                </div>
                                <div className="text-gray-500">
                                  {new Date(log.timestamp).toLocaleTimeString()}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-8 w-8">
                                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                  <span className="text-sm font-medium text-blue-600">
                                    {log.userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                  </span>
                                </div>
                              </div>
                              <div className="ml-3">
                                <div className="text-sm font-medium text-gray-900">
                                  {log.userName}
                                </div>
                                <div className="text-sm text-gray-500">
                                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getRoleColor(log.userRole)}`}>
                                    {log.userRole}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              {getActionIcon(log.action)}
                              <span className="ml-2 text-sm font-medium text-gray-900">
                                {log.action.replace('_', ' ').toUpperCase()}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                            {log.description}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(log.status)}`}>
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {filteredLogs.length === 0 && (
                    <div className="text-center py-12">
                      <Activity size={48} className="mx-auto text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Activity Logs Found</h3>
                      <p className="text-gray-500">
                        {hasActiveFilters 
                          ? 'Try adjusting your search criteria or filters.'
                          : 'No activity logs are available at the moment.'
                        }
                      </p>
                    </div>
                  )}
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
