import React, { useState } from 'react';
import DashboardLayout from '../../../layouts/DashboardLayout';
import RouteGuard from '../../../guards/RouteGuard';
import { AdminUserManagementSection } from '../../../sections/admin';
import { useUserManagement } from '../../../hooks/useUserManagement';
import { User } from '../../../types/user';
import Toast from '../../../components/common/Toast';

export default function SimplifiedUserManagementPage() {
  const {
    users,
    filteredUsers,
    loading,
    error,
    filters,
    userStats,
    setFilters,
    clearFilters,
    toggleUserStatus,
    deleteUser,
    refreshUsers,
  } = useUserManagement();

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const handleAddUser = () => {
    setShowAddModal(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setShowEditModal(true);
  };

  const handleDeleteUser = async (user: User) => {
    if (window.confirm(`Are you sure you want to delete ${user.username}?`)) {
      const result = await deleteUser(user.id);
      if (result.success) {
        setToast({ message: 'User deleted successfully', type: 'success' });
      } else {
        setToast({ message: result.message || 'Failed to delete user', type: 'error' });
      }
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'disabled' : 'active';
    const result = await toggleUserStatus(userId, newStatus);
    if (result.success) {
      setToast({ message: `User ${newStatus === 'active' ? 'enabled' : 'disabled'} successfully`, type: 'success' });
    } else {
      setToast({ message: result.message || 'Failed to update user status', type: 'error' });
    }
  };

  const handleExportData = () => {
    // Implement export functionality
    setToast({ message: 'Export functionality coming soon', type: 'info' });
  };

  const handleRefresh = () => {
    refreshUsers();
  };

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <DashboardLayout>
        <AdminUserManagementSection
          users={filteredUsers}
          loading={loading}
          error={error}
          stats={userStats}
          filters={filters}
          onFiltersChange={setFilters}
          onClearFilters={clearFilters}
          onAddUser={handleAddUser}
          onEditUser={handleEditUser}
          onDeleteUser={handleDeleteUser}
          onToggleUserStatus={handleToggleUserStatus}
          onExportData={handleExportData}
          onRefresh={handleRefresh}
        />

        {/* Toast Notifications */}
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </DashboardLayout>
    </RouteGuard>
  );
}
