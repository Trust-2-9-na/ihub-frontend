import { useState, useEffect, useCallback } from "react";
import { useAdminUsers } from "./useAdminUsers";
import { User, UserStats, UserFilters } from "../types/user";

export function useUserManagement() {
  const {
    allUsers,
    loading: apiLoading,
    error: apiError,
    loadAllUsers,
    updateUserStatus,
    deleteUser,
    resetUserPassword,
    refreshUsers
  } = useAdminUsers();

  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [filters, setFilters] = useState<UserFilters>({
    searchTerm: "",
    roleFilter: "all",
    statusFilter: "all"
  });

  // Filter users based on search term and filters
  useEffect(() => {
    let filtered = allUsers;

    // Search filter
    if (filters.searchTerm) {
      filtered = filtered.filter(user =>
        user.username.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        user.firstName.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(filters.searchTerm.toLowerCase())
      );
    }

    // Role filter
    if (filters.roleFilter !== "all") {
      filtered = filtered.filter(user => user.role === filters.roleFilter);
    }

    // Status filter
    if (filters.statusFilter !== "all") {
      filtered = filtered.filter(user => user.status === filters.statusFilter);
    }

    setFilteredUsers(filtered);
  }, [allUsers, filters]);

  // Calculate user statistics from filtered data
  const userStats: UserStats = {
    total: allUsers.length,
    students: allUsers.filter(u => u.role === "student").length,
    mentors: allUsers.filter(u => u.role === "mentor").length,
    supervisors: allUsers.filter(u => u.role === "supervisor").length,
    active: allUsers.filter(u => u.status === "active").length,
    pending: allUsers.filter(u => u.status === "pending").length,
    disabled: allUsers.filter(u => u.status === "disabled").length,
  };

  // Toggle user status
  const toggleUserStatus = useCallback(async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "disabled" : "active";
    
    try {
      const result = await updateUserStatus(userId, newStatus as "active" | "disabled" | "pending");
      
      if (result.success) {
        console.log(`User ${userId} status changed to ${newStatus}`);
        return { success: true, message: result.message };
      } else {
        console.error(`Failed to update user ${userId} status:`, result.message);
        return { success: false, message: result.message };
      }
    } catch (error) {
      console.error(`Error updating user ${userId} status:`, error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to update user status' 
      };
    }
  }, [updateUserStatus]);

  // Bulk enable all filtered users
  const enableAllFiltered = useCallback(async () => {
    const promises = filteredUsers.map(user => 
      updateUserStatus(user.id, "active")
    );
    
    try {
      const results = await Promise.all(promises);
      const successCount = results.filter(r => r.success).length;
      const failCount = results.length - successCount;
      
      console.log(`Enabled ${successCount} users, ${failCount} failed`);
      return { 
        success: successCount > 0, 
        message: `Enabled ${successCount} users${failCount > 0 ? `, ${failCount} failed` : ''}` 
      };
    } catch (error) {
      console.error('Error enabling users:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to enable users' 
      };
    }
  }, [filteredUsers, updateUserStatus]);

  // Bulk disable all filtered users
  const disableAllFiltered = useCallback(async () => {
    const promises = filteredUsers.map(user => 
      updateUserStatus(user.id, "disabled")
    );
    
    try {
      const results = await Promise.all(promises);
      const successCount = results.filter(r => r.success).length;
      const failCount = results.length - successCount;
      
      console.log(`Disabled ${successCount} users, ${failCount} failed`);
      return { 
        success: successCount > 0, 
        message: `Disabled ${successCount} users${failCount > 0 ? `, ${failCount} failed` : ''}` 
      };
    } catch (error) {
      console.error('Error disabling users:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to disable users' 
      };
    }
  }, [filteredUsers, updateUserStatus]);

  // Delete user
  const handleDeleteUser = useCallback(async (userId: string) => {
    try {
      const result = await deleteUser(userId);
      
      if (result.success) {
        console.log(`User ${userId} deleted successfully`);
        return { success: true, message: result.message };
      } else {
        console.error(`Failed to delete user ${userId}:`, result.message);
        return { success: false, message: result.message };
      }
    } catch (error) {
      console.error(`Error deleting user ${userId}:`, error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to delete user' 
      };
    }
  }, [deleteUser]);

  // Reset user password
  const handleResetPassword = useCallback(async (userId: string) => {
    try {
      const result = await resetUserPassword(userId);
      
      if (result.success) {
        console.log(`Password reset for user ${userId}`);
        return { success: true, message: result.message };
      } else {
        console.error(`Failed to reset password for user ${userId}:`, result.message);
        return { success: false, message: result.message };
      }
    } catch (error) {
      console.error(`Error resetting password for user ${userId}:`, error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to reset password' 
      };
    }
  }, [resetUserPassword]);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters({
      searchTerm: "",
      roleFilter: "all",
      statusFilter: "all"
    });
  }, []);

  // Load users with filters
  const loadUsersWithFilters = useCallback(async (newFilters?: UserFilters) => {
    if (newFilters) {
      setFilters(newFilters);
    }
    await loadAllUsers(newFilters || filters);
  }, [loadAllUsers, filters]);

  return {
    users: allUsers,
    filteredUsers,
    loading: apiLoading,
    error: apiError,
    filters,
    userStats,
    setFilters,
    clearFilters,
    toggleUserStatus,
    enableAllFiltered,
    disableAllFiltered,
    deleteUser: handleDeleteUser,
    resetPassword: handleResetPassword,
    refreshUsers,
    loadUsersWithFilters
  };
}
