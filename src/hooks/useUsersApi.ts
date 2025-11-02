import { useState, useEffect, useCallback } from 'react';
import { 
  getAllUsers, 
  getAllStudents, 
  getAllSupervisors, 
  getAllMentors,
  transformUserToLegacyFormat 
} from '../lib/api/users';
import { User } from '../types/user';
import { apiClient } from '../lib/api/apiClient';
import { tokenStorage } from '../lib/utils/tokenStorage';

export interface UseUsersApiReturn {
  users: User[];
  students: User[];
  supervisors: User[];
  mentors: User[];
  loading: boolean;
  error: string | null;
  refreshUsers: () => Promise<void>;
  refreshStudents: () => Promise<void>;
  refreshSupervisors: () => Promise<void>;
  refreshMentors: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

export function useUsersApi(): UseUsersApiReturn {
  const [users, setUsers] = useState<User[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [supervisors, setSupervisors] = useState<User[]>([]);
  const [mentors, setMentors] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if user is admin before making any API calls
  const tokenData = tokenStorage.getTokenData();
  const isAdmin = tokenData?.user?.role === 'admin';

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) {
      console.log('Skipping getAllUsers - user is not admin');
      return;
    }

    try {
      setError(null);
      
      // Check authentication first
      if (!apiClient.isAuthenticated()) {
        throw new Error('User is not authenticated. Please log in.');
      }
      
      const response = await getAllUsers();
      setUsers(response.data.users);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch users';
      setError(errorMessage);
      console.error('Error fetching users:', err);
    }
  }, [isAdmin]);

  const fetchStudents = useCallback(async () => {
    if (!isAdmin) {
      console.log('Skipping getAllStudents - user is not admin');
      return;
    }

    try {
      setError(null);
      
      // Check authentication first
      if (!apiClient.isAuthenticated()) {
        throw new Error('User is not authenticated. Please log in.');
      }
      
      const response = await getAllStudents();
      setStudents(response.data.students);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch students';
      setError(errorMessage);
      console.error('Error fetching students:', err);
    }
  }, [isAdmin]);

  const fetchSupervisors = useCallback(async () => {
    if (!isAdmin) {
      console.log('Skipping getAllSupervisors - user is not admin');
      return;
    }

    try {
      setError(null);
      const response = await getAllSupervisors();
      setSupervisors(response.data.supervisors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch supervisors');
      console.error('Error fetching supervisors:', err);
    }
  }, [isAdmin]);

  const fetchMentors = useCallback(async () => {
    if (!isAdmin) {
      console.log('Skipping getAllMentors - user is not admin');
      return;
    }

    try {
      setError(null);
      const response = await getAllMentors();
      setMentors(response.data.mentors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch mentors');
      console.error('Error fetching mentors:', err);
    }
  }, [isAdmin]);

  const refreshUsers = useCallback(async () => {
    setLoading(true);
    await fetchUsers();
    setLoading(false);
  }, [fetchUsers]);

  const refreshStudents = useCallback(async () => {
    setLoading(true);
    await fetchStudents();
    setLoading(false);
  }, [fetchStudents]);

  const refreshSupervisors = useCallback(async () => {
    setLoading(true);
    await fetchSupervisors();
    setLoading(false);
  }, [fetchSupervisors]);

  const refreshMentors = useCallback(async () => {
    setLoading(true);
    await fetchMentors();
    setLoading(false);
  }, [fetchMentors]);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchUsers(),
        fetchStudents(),
        fetchSupervisors(),
        fetchMentors()
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [fetchUsers, fetchStudents, fetchSupervisors, fetchMentors]);

  // Load initial data
  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  return {
    users,
    students,
    supervisors,
    mentors,
    loading,
    error,
    refreshUsers,
    refreshStudents,
    refreshSupervisors,
    refreshMentors,
    refreshAll
  };
}

// Helper hook for legacy format compatibility
export function useUsersApiLegacy() {
  const apiData = useUsersApi();
  
  // Safe transformation with error handling
  const safeTransform = (users: User[]) => {
    return users.map(user => {
      try {
        return transformUserToLegacyFormat(user);
      } catch (error) {
        console.error('Error transforming user:', user, error);
        // Return a safe fallback object
        return {
          id: user.user_uuid || 'unknown',
          firstName: 'Unknown',
          lastName: 'User',
          email: user.email || '',
          username: user.username || '',
          role: 'unknown',
          status: 'disabled',
          phone: '',
          department: '',
          school: '',
          program: '',
          yearOfStudy: '',
          organization: '',
          expertise: '',
          yearsExp: 0,
          createdAt: new Date().toISOString(),
          lastLogin: null,
          image: null,
          adminType: undefined,
          privileges: [],
          createdBy: undefined
        };
      }
    });
  };
  
  return {
    ...apiData,
    users: safeTransform(apiData.users),
    students: safeTransform(apiData.students),
    supervisors: safeTransform(apiData.supervisors),
    mentors: safeTransform(apiData.mentors),
  };
}
