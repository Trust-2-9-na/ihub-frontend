import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  adminCohortApi, 
  supervisorCohortApi, 
  studentCohortApi, 
  mentorCohortApi 
} from '../lib/api/cohorts';
import { 
  Cohort, 
  CreateCohortRequest, 
  UpdateCohortRequest, 
  CohortFilters, 
  CohortStats,
  CohortApiResponse 
} from '../types/cohort';

interface UseCohortManagementReturn {
  cohorts: Cohort[];
  loading: boolean;
  error: string | null;
  stats: CohortStats | null;
  createCohort: (data: CreateCohortRequest) => Promise<boolean>;
  updateCohort: (cohortId: string, data: UpdateCohortRequest) => Promise<boolean>;
  deleteCohort: (cohortId: string) => Promise<boolean>;
  deleteCohorts: (cohortIds: string[]) => Promise<boolean>;
  refreshCohorts: () => Promise<void>;
  getCohortById: (cohortId: string) => Promise<Cohort | null>;
}

export function useCohortManagement(filters?: CohortFilters): UseCohortManagementReturn {
  const { user } = useAuth();
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<CohortStats | null>(null);

  // Get the appropriate API based on user role
  const getApiClient = useCallback(() => {
    switch (user?.role) {
      case 'admin':
        return adminCohortApi;
      case 'supervisor':
        return supervisorCohortApi;
      case 'student':
        return studentCohortApi;
      case 'mentor':
        return mentorCohortApi;
      default:
        return null;
    }
  }, [user?.role]);

  // Fetch cohorts
  const fetchCohorts = useCallback(async () => {
    const api = getApiClient();
    if (!api) {
      setError('No API client available for your role');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await api.getCohorts(filters);
      
      // Debug logging
      console.log('🔍 Cohort API Response:', {
        success: response.success,
        hasData: !!response.data,
        dataLength: response.data?.length,
        data: response.data,
        message: response.message,
        status: response.status
      });
      
      if (response.success && response.data) {
        console.log('✅ Setting cohorts:', response.data);
        setCohorts(response.data);
      } else {
        const errorMessage = response.message || 'Failed to fetch cohorts';
        console.error('Cohort API Error:', {
          message: errorMessage,
          status: response.status,
          response: response
        });
        
        // Provide more specific error messages based on status code
        let displayMessage = errorMessage;
        if (response.status === 500) {
          displayMessage = 'Server Error (500): Please check your backend server logs';
        } else if (response.status === 404) {
          displayMessage = 'API endpoint not found (404): Check if the backend is running';
        } else if (response.status === 401) {
          displayMessage = 'Authentication Error (401): Please login again';
        } else if (response.status === 403) {
          displayMessage = 'Access Denied (403): You do not have permission';
        }
        
        setError(displayMessage);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Network error occurred';
      console.error('Cohort Fetch Error:', err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [getApiClient, filters]);

  // Fetch cohort statistics (admin only)
  const fetchStats = useCallback(async () => {
    if (user?.role !== 'admin') return;

    try {
      const response = await adminCohortApi.getCohortStats();
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch cohort stats:', err);
    }
  }, [user?.role]);

  // Create cohort
  const createCohort = useCallback(async (data: CreateCohortRequest): Promise<boolean> => {
    const api = getApiClient();
    if (!api || !('createCohort' in api)) {
      setError('Create cohort not available for your role');
      return false;
    }

    try {
      setError(null);
      console.log('🚀 Creating cohort with data:', data);
      const response = await (api as any).createCohort(data);
      console.log('📥 Create cohort response:', response);
      
      if (response.success) {
        console.log('✅ Cohort created successfully, refreshing data...');
        await fetchCohorts(); // Refresh the list
        if (user?.role === 'admin') {
          await fetchStats(); // Refresh stats for admin
        }
        console.log('🎉 Cohort creation completed successfully');
        return true;
      } else {
        const errorMessage = response.message || 'Failed to create cohort';
        console.error('❌ Cohort creation failed:', errorMessage, response);
        setError(errorMessage);
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      console.error('💥 Cohort creation error:', err);
      setError(errorMessage);
      return false;
    }
  }, [getApiClient, fetchCohorts, fetchStats, user?.role]);

  // Update cohort
  const updateCohort = useCallback(async (cohortId: string, data: UpdateCohortRequest): Promise<boolean> => {
    const api = getApiClient();
    if (!api || !('updateCohort' in api)) {
      setError('Update cohort not available for your role');
      return false;
    }

    try {
      setError(null);
      const response = await (api as any).updateCohort(cohortId, data);
      
      if (response.success) {
        await fetchCohorts(); // Refresh the list
        if (user?.role === 'admin') {
          await fetchStats(); // Refresh stats for admin
        }
        return true;
      } else {
        setError(response.message || 'Failed to update cohort');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return false;
    }
  }, [getApiClient, fetchCohorts, fetchStats, user?.role]);

  // Delete cohort
  const deleteCohort = useCallback(async (cohortId: string): Promise<boolean> => {
    const api = getApiClient();
    if (!api || !('deleteCohort' in api)) {
      setError('Delete cohort not available for your role');
      return false;
    }

    try {
      setError(null);
      const response = await (api as any).deleteCohort(cohortId);
      
      if (response.success) {
        await fetchCohorts(); // Refresh the list
        if (user?.role === 'admin') {
          await fetchStats(); // Refresh stats for admin
        }
        return true;
      } else {
        setError(response.message || 'Failed to delete cohort');
        return false;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return false;
    }
  }, [getApiClient, fetchCohorts, fetchStats, user?.role]);

  // Delete multiple cohorts
  const deleteCohorts = useCallback(async (cohortIds: string[]): Promise<boolean> => {
    const api = getApiClient();
    if (!api || !('deleteCohorts' in api)) {
      setError('Delete cohorts not available for your role');
      return false;
    }

    try {
      setError(null);
      console.log('🗑️ Deleting cohorts with IDs:', cohortIds);
      
      // Try bulk delete first
      try {
        console.log('🚀 Attempting bulk delete API...');
        const response = await (api as any).deleteCohorts(cohortIds);
        console.log('📥 Delete cohorts response:', response);
        
        if (response.success) {
          console.log('✅ Cohorts deleted successfully via bulk API, refreshing data...');
          await fetchCohorts(); // Refresh the list
          if (user?.role === 'admin') {
            await fetchStats(); // Refresh stats for admin
          }
          console.log('🎉 Cohort deletion completed successfully');
          return true;
        } else {
          console.error('❌ Bulk delete API returned error:', response.message);
          throw new Error(response.message || 'Bulk delete failed');
        }
      } catch (bulkError) {
        console.warn('⚠️ Bulk delete failed, falling back to individual deletes:', bulkError);
        
        // Fallback to individual deletes using the API directly
        let successCount = 0;
        let errorCount = 0;
        
        for (const cohortId of cohortIds) {
          try {
            console.log(`🗑️ Deleting individual cohort: ${cohortId}`);
            const response = await (api as any).deleteCohort(cohortId);
            
            if (response.success) {
              console.log(`✅ Cohort ${cohortId} deleted successfully`);
              successCount++;
            } else {
              console.error(`❌ Failed to delete cohort ${cohortId}:`, response.message);
              errorCount++;
            }
          } catch (err) {
            console.error(`💥 Error deleting cohort ${cohortId}:`, err);
            errorCount++;
          }
        }
        
        // Refresh data after individual deletes
        await fetchCohorts();
        if (user?.role === 'admin') {
          await fetchStats();
        }
        
        if (errorCount === 0) {
          console.log(`✅ All ${successCount} cohorts deleted successfully`);
          return true;
        } else if (successCount > 0) {
          console.log(`⚠️ ${successCount} cohorts deleted, ${errorCount} failed`);
          setError(`${successCount} cohorts deleted successfully, ${errorCount} failed`);
          return true; // Partial success
        } else {
          const errorMsg = `All ${cohortIds.length} cohort deletions failed. Please check your backend server and try again.`;
          console.error('❌', errorMsg);
          throw new Error(errorMsg);
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      console.error('💥 Cohort deletion error:', err);
      setError(errorMessage);
      return false;
    }
  }, [getApiClient, fetchCohorts, fetchStats, user?.role]);

  // Get cohort by ID
  const getCohortById = useCallback(async (cohortId: string): Promise<Cohort | null> => {
    const api = getApiClient();
    if (!api || !api.getCohortById) return null;

    try {
      const response = await api.getCohortById(cohortId);
      return response.success && response.data ? response.data : null;
    } catch (err) {
      console.error('Failed to fetch cohort:', err);
      return null;
    }
  }, [getApiClient]);

  // Refresh cohorts manually
  const refreshCohorts = useCallback(async () => {
    await fetchCohorts();
    if (user?.role === 'admin') {
      await fetchStats();
    }
  }, [fetchCohorts, fetchStats, user?.role]);

  // Initial load
  useEffect(() => {
    if (user) {
      fetchCohorts();
      if (user.role === 'admin') {
        fetchStats();
      }
    }
  }, [user, fetchCohorts, fetchStats]);

  return {
    cohorts,
    loading,
    error,
    stats,
    createCohort,
    updateCohort,
    deleteCohort,
    deleteCohorts,
    refreshCohorts,
    getCohortById,
  };
}
