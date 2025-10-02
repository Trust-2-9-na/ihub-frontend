import React from "react";
import DashboardLayout from "../../../src/layouts/DashboardLayout";
import RouteGuard from "../../../src/guards/RouteGuard";
import { useUserManagement } from "../../../src/hooks/useUserManagement";
import UserManagementHeader from "../../../src/components/admin/users/UserManagementHeader";
import UserStats from "../../../src/components/admin/users/UserStats";
import UserFilters from "../../../src/components/admin/users/UserFilters";
import BulkActions from "../../../src/components/admin/users/BulkActions";
import UserTable from "../../../src/components/admin/users/UserTable";

export default function AdminUsersPage() {
  const {
    users,
    filteredUsers,
    loading,
    filters,
    userStats,
    setFilters,
    toggleUserStatus,
    enableAllFiltered,
    disableAllFiltered
  } = useUserManagement();

  const handleAddUser = () => {
    console.log("Add user functionality");
    // TODO: Implement add user functionality
  };

  const handleExportData = () => {
    console.log("Export data functionality");
    // TODO: Implement export data functionality
  };

  const handleViewUser = (user: any) => {
    console.log("View user:", user);
    // TODO: Implement view user functionality
  };

  const handleEditUser = (user: any) => {
    console.log("Edit user:", user);
    // TODO: Implement edit user functionality
  };

  if (loading) {
    return (
      <RouteGuard allowedRoles={["admin"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        </DashboardLayout>
      </RouteGuard>
    );
  }

  return (
    <RouteGuard allowedRoles={["admin"]}>
      <DashboardLayout>
        <div className="space-y-6">
          <UserManagementHeader 
            onAddUser={handleAddUser}
            onExportData={handleExportData}
          />

          <UserStats stats={userStats} />

          <UserFilters 
            filters={filters}
            onFiltersChange={setFilters}
          />

          <BulkActions 
            filteredUsers={filteredUsers}
            onEnableAll={enableAllFiltered}
            onDisableAll={disableAllFiltered}
          />

          <UserTable 
            users={filteredUsers}
            onViewUser={handleViewUser}
            onEditUser={handleEditUser}
            onToggleUserStatus={toggleUserStatus}
          />
        </div>
      </DashboardLayout>
    </RouteGuard>
  );
}
