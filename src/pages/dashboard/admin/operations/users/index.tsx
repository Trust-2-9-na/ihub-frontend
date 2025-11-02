import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { operationsAdminUserApi } from '../../../../../lib/api/users';
import { Header, Statistics, Filters, UsersTable } from '../../../../../sections/users-opsadmin';
import { Users } from 'lucide-react';
import { User } from '../../../../../types/user';
import { UserFilters, UserStats } from '../../../../../types/user';

export default function OperationsAdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Fetch users data
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const filters: Partial<UserFilters> = {};
      if (roleFilter !== 'all') {
        filters.roleFilter = roleFilter as any;
      }
      if (statusFilter !== 'all') {
        filters.statusFilter = statusFilter as any;
      }
      
      const response = await operationsAdminUserApi.getAllUsers(filters as any);
      
      if (response.success && response.data) {
        setUsers(response.data as any);
      } else {
        setError(response.message || 'Failed to fetch users');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(errorMessage);
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch user statistics
  const fetchUserStats = async () => {
    try {
      const response = await operationsAdminUserApi.getUserStats();
      
      if (response.success && response.data) {
        setUserStats(response.data);
      }
    } catch (err) {
      console.error('Error fetching user stats:', err);
    }
  };

  // Load data on component mount
  useEffect(() => {
    fetchUsers();
    fetchUserStats();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  // Transform User[] to OpsUser[] format for the table component
  const transformToOpsUser = (user: User) => ({
    id: user.user_uuid || user.id || '',
    firstName: user.profile?.first_name || user.firstName || '',
    lastName: user.profile?.last_name || user.lastName || '',
    email: user.email,
    role: user.role.toLowerCase(),
    status: user.is_active ? 'active' : 'disabled',
    lastLogin: user.lastLogin,
    department: user.supervisor_profile?.department || user.mentor_profile?.department || user.department,
    createdAt: user.createdAt || new Date().toISOString(),
    year: user.student_profile?.year_of_study || user.yearOfStudy,
    expertise: user.supervisor_profile?.expertise || user.mentor_profile?.expertise || user.expertise,
    cohort: '', // This would need to be fetched separately
    assignedCohorts: [],
    assignedStudents: []
  });

  const filteredUsers = users.filter(user => {
    const matchesSearch = searchTerm === '' || 
      (user.profile?.first_name && user.profile.first_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.profile?.last_name && user.profile.last_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.supervisor_profile?.department && user.supervisor_profile.department.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.mentor_profile?.department && user.mentor_profile.department.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesSearch;
  }).map(transformToOpsUser);

  const handleViewDetails = (user: any) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  const handleRefresh = async () => {
    try {
      await Promise.all([fetchUsers(), fetchUserStats()]);
      setToast({ message: 'Data refreshed successfully', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to refresh data', type: 'error' });
    }
  };




  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedUser(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setRoleFilter('all');
    setStatusFilter('all');
  };

  const hasActiveFilters = searchTerm !== '' || roleFilter !== 'all' || statusFilter !== 'all';

  // Use API stats if available, otherwise calculate from current users
  const displayStats = userStats || {
    total: users.length,
    students: users.filter(u => u.role === 'Student').length,
    supervisors: users.filter(u => u.role === 'Supervisor').length,
    mentors: users.filter(u => u.role === 'Mentor').length,
    active: users.filter(u => u.is_active).length,
    disabled: users.filter(u => !u.is_active).length,
    inactive: users.filter(u => !u.is_active).length, // Add missing inactive property
    pending: users.filter(u => u.status === 'pending').length
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard 
        privilegeId="user_read" 
        requireOpsAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Users size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need Operations Admin privileges to access user information.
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
            <Header onRefresh={handleRefresh} />
            <Statistics userStats={displayStats as any} />
            <Filters
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              roleFilter={roleFilter}
              setRoleFilter={setRoleFilter}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />
            <UsersTable
              users={filteredUsers}
              loading={loading}
              hasActiveFilters={hasActiveFilters}
              onViewDetails={handleViewDetails}
              onCloseDetails={handleCloseDetails}
              selectedUser={selectedUser}
              showDetailsModal={showDetailsModal}
            />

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
