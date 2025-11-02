import { useState, useEffect, useCallback } from 'react';
import { systemAdminUserApi } from '../lib/api/users';
import { User, UserStats, UserFilters } from '../types/user';

export function useAdminUsers() {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [supervisors, setSupervisors] = useState<User[]>([]);
  const [mentors, setMentors] = useState<User[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAllUsers = useCallback(async (filters?: UserFilters) => {
    try {
      console.log('🔄 Loading all users with filters:', filters);
      const response = await adminUserApi.getAllUsers(filters);
      
      if (response.success && response.data) {
        console.log('✅ All users loaded successfully:', response.data);
        setAllUsers(response.data);
        
        // Separate users by role
        const students = response.data.filter(user => user.role === 'student');
        const supervisors = response.data.filter(user => user.role === 'supervisor');
        const mentors = response.data.filter(user => user.role === 'mentor');
        
        setStudents(students);
        setSupervisors(supervisors);
        setMentors(mentors);
      } else {
        console.error('❌ Failed to load all users:', response.message);
        setError(response.message || 'Failed to load users');
      }
    } catch (err) {
      console.error('❌ Error loading all users:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while loading users');
    }
  }, []);

  const loadStudents = useCallback(async (filters?: UserFilters) => {
    try {
      console.log('🔄 Loading students with filters:', filters);
      const response = await adminUserApi.getStudents(filters);
      
      if (response.success && response.data) {
        console.log('✅ Students loaded successfully:', response.data);
        setStudents(response.data);
      } else {
        console.error('❌ Failed to load students:', response.message);
        setError(response.message || 'Failed to load students');
      }
    } catch (err) {
      console.error('❌ Error loading students:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while loading students');
    }
  }, []);

  const loadSupervisors = useCallback(async (filters?: UserFilters) => {
    try {
      console.log('🔄 Loading supervisors with filters:', filters);
      const response = await adminUserApi.getSupervisors(filters);
      
      if (response.success && response.data) {
        console.log('✅ Supervisors loaded successfully:', response.data);
        setSupervisors(response.data);
      } else {
        console.error('❌ Failed to load supervisors:', response.message);
        setError(response.message || 'Failed to load supervisors');
      }
    } catch (err) {
      console.error('❌ Error loading supervisors:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while loading supervisors');
    }
  }, []);

  const loadMentors = useCallback(async (filters?: UserFilters) => {
    try {
      console.log('🔄 Loading mentors with filters:', filters);
      const response = await adminUserApi.getMentors(filters);
      
      if (response.success && response.data) {
        console.log('✅ Mentors loaded successfully:', response.data);
        setMentors(response.data);
      } else {
        console.error('❌ Failed to load mentors:', response.message);
        setError(response.message || 'Failed to load mentors');
      }
    } catch (err) {
      console.error('❌ Error loading mentors:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while loading mentors');
    }
  }, []);

  const loadStats = useCallback(async () => {
    try {
      console.log('🔄 Loading user stats...');
      const response = await adminUserApi.getUserStats();
      
      if (response.success && response.data) {
        console.log('✅ User stats loaded successfully:', response.data);
        setStats(response.data);
      } else {
        console.error('❌ Failed to load user stats:', response.message);
      }
    } catch (err) {
      console.error('❌ Error loading user stats:', err);
    }
  }, []);

  const loadAllUsersWithStats = useCallback(async (filters?: UserFilters) => {
    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        loadAllUsers(filters),
        loadStats()
      ]);
    } finally {
      setLoading(false);
    }
  }, [loadAllUsers, loadStats]);

  const updateUserStatus = useCallback(async (userId: string, status: 'active' | 'disabled' | 'pending') => {
    try {
      const response = await adminUserApi.updateUserStatus(userId, status);
      
      if (response.success) {
        // Update user in all lists
        setStudents(prev => prev.map(user => 
          user.id === userId ? { ...user, status } : user
        ));
        setSupervisors(prev => prev.map(user => 
          user.id === userId ? { ...user, status } : user
        ));
        setMentors(prev => prev.map(user => 
          user.id === userId ? { ...user, status } : user
        ));
        
        // Update stats
        if (stats) {
          const oldStatus = [...students, ...supervisors, ...mentors].find(u => u.id === userId)?.status;
          if (oldStatus && oldStatus !== status) {
            setStats(prev => prev ? {
              ...prev,
              [oldStatus]: Math.max(0, prev[oldStatus as keyof UserStats] - 1),
              [status]: (prev[status as keyof UserStats] as number) + 1
            } : null);
          }
        }
        
        return { success: true, message: response.message };
      }
      
      return { success: false, message: response.message };
    } catch (error) {
      console.error('Error updating user status:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to update user status' 
      };
    }
  }, [students, supervisors, mentors, stats]);

  const deleteUser = useCallback(async (userId: string) => {
    try {
      const response = await adminUserApi.deleteUser(userId);
      
      if (response.success) {
        // Remove user from all lists
        setStudents(prev => prev.filter(user => user.id !== userId));
        setSupervisors(prev => prev.filter(user => user.id !== userId));
        setMentors(prev => prev.filter(user => user.id !== userId));
        
        // Update stats
        if (stats) {
          const user = [...students, ...supervisors, ...mentors].find(u => u.id === userId);
          if (user) {
            setStats(prev => prev ? {
              ...prev,
              total: Math.max(0, prev.total - 1),
              [user.role]: Math.max(0, (prev[user.role as keyof UserStats] as number) - 1),
              [user.status]: Math.max(0, (prev[user.status as keyof UserStats] as number) - 1)
            } : null);
          }
        }
        
        return { success: true, message: response.message };
      }
      
      return { success: false, message: response.message };
    } catch (error) {
      console.error('Error deleting user:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to delete user' 
      };
    }
  }, [students, supervisors, mentors, stats]);

  const resetUserPassword = useCallback(async (userId: string) => {
    try {
      const response = await adminUserApi.resetUserPassword(userId);
      return { success: response.success, message: response.message };
    } catch (error) {
      console.error('Error resetting password:', error);
      return { 
        success: false, 
        message: error instanceof Error ? error.message : 'Failed to reset password' 
      };
    }
  }, []);

  const refreshUsers = useCallback(() => {
    loadAllUsersWithStats();
  }, [loadAllUsersWithStats]);

  // Load all users on mount
  useEffect(() => {
    loadAllUsersWithStats();
  }, [loadAllUsersWithStats]);

  return {
    allUsers,
    students,
    supervisors,
    mentors,
    stats,
    loading,
    error,
    loadAllUsers,
    loadStudents,
    loadSupervisors,
    loadMentors,
    loadStats,
    loadAllUsersWithStats,
    updateUserStatus,
    deleteUser,
    resetUserPassword,
    refreshUsers,
  };
}
