import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons/index';
import { AdminCreateUserModal, AdminEditUserPermissionsModal } from '../../../../../components/modals';
import { ConfirmModal } from '../../../../../components/modals/common';
import { getAllUsers, getAllStudents, getAllSupervisors, getAllMentors, enableUser, disableUser } from '../../../../../lib/api/users';
import { User } from '../../../../../types/user';
import AuthStatus from '../../../../../components/auth/AuthStatus';
import { 
  Shield, 
  Users, 
  UserPlus, 
  RefreshCw,
  Search,
  Filter,
  X,
  Edit,
  Trash2,
  Eye,
  Ban,
  CheckCircle
} from 'lucide-react';

export default function SystemAdminUsersPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [confirmUserId, setConfirmUserId] = useState<number | null>(null);
  const [confirmShouldEnable, setConfirmShouldEnable] = useState<boolean>(false);
  const [confirmName, setConfirmName] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  // Debug logging (development only)
  if (process.env.NODE_ENV === 'development') {
    console.log('SystemAdminUsersPage - User:', user);
    console.log('SystemAdminUsersPage - User adminType:', user?.adminType);
    console.log('SystemAdminUsersPage - User role:', user?.role);
  }

  // Load users on component mount
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getAllUsers();
        setUsers(response.data.users);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
        setError(errorMessage);
        console.error('Error loading users:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  // Refresh function
  const refreshAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllUsers();
      setUsers(response.data.users);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(errorMessage);
      console.error('Error refreshing users:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const firstName = user.profile?.first_name || user.firstName || '';
    const lastName = user.profile?.last_name || user.lastName || '';
    const email = user.email || '';
    
    const matchesSearch = searchTerm === '' || 
      firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const userRole = user.role?.toLowerCase() || '';
    const matchesRole = roleFilter === 'all' || userRole === roleFilter.toLowerCase();
    
    const userStatus = user.is_active ? 'active' : 'disabled';
    const matchesStatus = statusFilter === 'all' || userStatus === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleCreateUser = () => {
    setShowCreateModal(true);
  };

  const handleEditUser = (userId: string) => {
    setToast({ message: `Edit user ${userId} functionality would open here`, type: 'info' });
  };

  

  const handleToggleStatus = async (userId: number) => {
    try {
      const target = users.find(u => u.user_id === userId);
      if (!target) return;
      const shouldEnable = !target.is_active;

      const res = shouldEnable ? await enableUser(userId) : await disableUser(userId);
      const updated = res.data?.updated_users?.[0];

      if (updated) {
        setUsers(prev => prev.map(u => u.user_id === updated.user_id ? { ...u, is_active: updated.is_active } : u));
        setToast({ message: shouldEnable ? 'User enabled' : 'User disabled', type: 'success' });
      } else {
        setToast({ message: 'No users updated', type: 'info' });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update user status';
      setToast({ message: msg, type: 'error' });
    }
  };

  const handleResetPassword = (userId: string) => {
    setToast({ message: `Password reset for user ${userId}`, type: 'success' });
  };

  const handleRefresh = async () => {
    try {
      await refreshAll();
      setToast({ message: 'Data refreshed successfully!', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to refresh data', type: 'error' });
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setRoleFilter('all');
    setStatusFilter('all');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const hasActiveFilters = searchTerm !== '' || roleFilter !== 'all' || statusFilter !== 'all';

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard 
        privilegeId="user_read" 
        requireSystemAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Users size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need System Admin privileges to access user management.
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
            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <X className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error loading users</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center space-x-3">
                  <Shield className="h-8 w-8 text-purple-600" />
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                    <p className="mt-1 text-sm text-gray-500">
                      Manage user permissions, roles, and account status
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
                  onClick={handleCreateUser}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <UserPlus size={16} className="mr-2" />
                  Create User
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
                    <p className="text-sm font-medium text-gray-500">Total Users</p>
                    <p className="text-2xl font-semibold text-gray-900">{users.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                    <CheckCircle className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Active Users</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {users.filter(u => u.is_active).length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                    <Ban className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Inactive Users</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {users.filter(u => !u.is_active).length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-orange-500 rounded-md p-3">
                    <UserPlus className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Pending Users</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {users.filter(u => u.status === 'pending').length}
                    </p>
                  </div>
                </div>
              </div>
            </div>




            {/* Filters */}
            
              <div className="bg-white shadow rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Filter Users</h3>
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by name or email..."
                        className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Roles</option>
                      <option value="student">Student</option>
                      <option value="supervisor">Supervisor</option>
                      <option value="mentor">Mentor</option>
                      <option value="admin">Admin</option>
                    </select>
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
                      <option value="disabled">disabled</option>
                      <option value="pending">Pending</option>
                    </select>
                  </div>
                </div>
              </div>
            

            {/* Users Table */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Users</h3>
                <p className="text-sm text-gray-500 mt-1">Manage all user accounts and their settings</p>
              </div>
              
              {loading ? (
                <div className="p-8 text-center">
                  <div className="inline-flex items-center">
                    <RefreshCw className="animate-spin h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-gray-600">Loading users...</span>
                  </div>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-8 text-center">
                  <Users size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
                  <p className="text-gray-500 mb-4">
                    {hasActiveFilters 
                      ? 'Try adjusting your search criteria or filters'
                      : 'Get started by creating your first user account'
                    }
                  </p>
                  {!hasActiveFilters && (
                    <Buttons
                      onClick={handleCreateUser}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                    >
                      <UserPlus size={16} className="mr-2" />
                      Create First User
                    </Buttons>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredUsers.map((user) => {
                        const firstName = user.profile?.first_name || user.firstName || '';
                        const lastName = user.profile?.last_name || user.lastName || '';
                        const userRole = user.role?.toLowerCase() || '';
                        const userStatus = user.is_active ? 'active' : 'disabled';
                        const department = user.student_profile?.school || user.mentor_profile?.department || user.supervisor_profile?.department || user.department || '';
                        const expertise = user.mentor_profile?.expertise || user.supervisor_profile?.expertise || user.expertise || '';
                        const yearOfStudy = user.student_profile?.year_of_study || user.yearOfStudy || '';
                        
                        return (
                          <tr key={user.user_uuid} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-10 w-10">
                                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                    <span className="text-sm font-medium text-blue-600">
                                      {firstName.charAt(0)}{lastName.charAt(0)}
                                    </span>
                                  </div>
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">
                                    {firstName} {lastName}
                                  </div>
                                  <div className="text-sm text-gray-500">{user.email}</div>
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(userRole)}`}>
                                {userRole}
                              </span>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(userStatus)}`}>
                                {userStatus}
                              </span>
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                            </td>

                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex justify-end space-x-2">
                                <Buttons
                                  onClick={() => router.push(`/dashboard/admin/system/users/${user.user_id}`)}
                                  className="text-blue-600 hover:text-blue-900"
                                >
                                  <Eye size={16} />
                                </Buttons>
                                <Buttons
                                  onClick={() => { setEditingUser(user); setShowEditModal(true); }}
                                  className="text-green-600 hover:text-green-900"
                                  title="Edit User Permissions"
                                >
                                  <Edit size={16} />
                                </Buttons>
                                <Buttons
                                  onClick={() => {
                                    setConfirmUserId(user.user_id);
                                    setConfirmShouldEnable(!user.is_active);
                                    setConfirmName(`${firstName} ${lastName}`.trim());
                                    setConfirmOpen(true);
                                  }}
                                  className={`${userStatus === 'active' ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                                >
                                  {userStatus === 'active' ? <Ban size={16} /> : <CheckCircle size={16} />}
                                </Buttons>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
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

            {/* Create User Modal */}
            <AdminCreateUserModal
              isOpen={showCreateModal}
              onClose={() => setShowCreateModal(false)}
              onCreated={async () => {
                await refreshAll();
                setToast({ message: 'User created successfully', type: 'success' });
              }}
            />

            {/* Edit User Permissions Modal */}
            {editingUser && (
              <AdminEditUserPermissionsModal
                isOpen={showEditModal}
                onClose={() => { setShowEditModal(false); setEditingUser(null); }}
                user={editingUser}
                onSaved={async () => { await refreshAll(); setToast({ message: 'User permissions updated', type: 'success' }); }}
              />
            )}

          {/* Confirm Enable/Disable */}
          <ConfirmModal
            isOpen={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            onConfirm={async () => {
              if (confirmUserId == null) return;
              try {
                setConfirmLoading(true);
                await handleToggleStatus(confirmUserId);
                setConfirmOpen(false);
              } finally {
                setConfirmLoading(false);
              }
            }}
            title={confirmShouldEnable ? 'Enable User' : 'Disable User'}
            message={confirmShouldEnable
              ? `Are you sure you want to enable ${confirmName}?`
              : `Are you sure you want to disable ${confirmName}?`}
            confirmText={confirmShouldEnable ? 'Enable' : 'Disable'}
            cancelText="Cancel"
            variant={confirmShouldEnable ? 'info' : 'danger'}
            loading={confirmLoading}
          />

          </div>
        </DashboardLayout>
      </PrivilegeGuard>
    </ProtectedRoute>
  );
}
