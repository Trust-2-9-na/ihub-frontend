import { useState, useEffect, useCallback } from 'react';
import { fetchCohorts, createCohort, updateCohort, deleteCohort, transformCohortAPI, Cohort, CohortAPIResponse } from '../lib/api/cohorts';

export interface UseCohortsReturn {
  cohorts: Cohort[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  refetch: () => Promise<void>;
  createCohort: (cohortData: Partial<Cohort>) => Promise<{ cohort_id: number; cohort: any }>;
  updateCohort: (cohortId: string, cohortData: Partial<Cohort>) => Promise<void>;
  deleteCohort: (cohortIds: string | string[]) => Promise<void>;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
}

export function useCohorts(initialPage: number = 1, initialPageSize: number = 10): UseCohortsReturn {
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const fetchCohortsData = useCallback(async (page: number, size: number) => {
    try {
      setLoading(true);
      setError(null);
      
      const response: CohortAPIResponse = await fetchCohorts(page, size);
      
      // Check if response and data exist
      if (!response || !response.data) {
        throw new Error('Invalid response structure: missing data');
      }
      
      // Handle the correct data structure - cohorts array is at response.data.cohorts
      let cohortsArray: any[] = [];
      if (response.data && response.data.cohorts && Array.isArray(response.data.cohorts)) {
        cohortsArray = response.data.cohorts;
      } else {
        console.warn('No cohorts array found in response:', response.data);
        cohortsArray = [];
      }
      
      // Transform API data to our internal format
      const transformedCohorts = cohortsArray.map(transformCohortAPI);
      
      setCohorts(transformedCohorts);
      setTotalCount(response.data.cohort_count || 0);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch cohorts';
      setError(errorMessage);
      console.error('Error fetching cohorts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const refetch = useCallback(async () => {
    await fetchCohortsData(currentPage, pageSize);
  }, [currentPage, pageSize, fetchCohortsData]);

  const handleCreateCohort = useCallback(async (cohortData: Partial<Cohort>) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🪝 useCohorts: Calling createCohort API...');
      const result = await createCohort(cohortData);
      console.log('🪝 useCohorts: Result from createCohort:', result);
      
      // Refresh the data after creating
      await fetchCohortsData(currentPage, pageSize);
      
      console.log('🪝 useCohorts: Returning result to component:', result);
      return result;
    } catch (err) {
      console.error('🪝 useCohorts: Error creating cohort:', err);
      
      // Enhanced error handling with user-friendly messages
      let errorMessage = 'Failed to create cohort';
      
      if (err instanceof Error) {
        errorMessage = err.message;
        
        // Provide more specific guidance based on error type
        if (err.message.includes('Server error')) {
          errorMessage += '\n\nTroubleshooting steps:\n1. Check if the backend server is running\n2. Verify the API endpoint is accessible\n3. Check server logs for detailed error information';
        } else if (err.message.includes('Authentication error')) {
          errorMessage += '\n\nPlease log out and log back in to refresh your session.';
        } else if (err.message.includes('Permission denied')) {
          errorMessage += '\n\nPlease contact your administrator to verify your permissions.';
        } else if (err.message.includes('Network error')) {
          errorMessage += '\n\nPlease check your internet connection and try again.';
        }
      }
      
      setError(errorMessage);
      throw err; // Re-throw so the UI can handle it
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, fetchCohortsData]);

  const handleUpdateCohort = useCallback(async (cohortId: string, cohortData: Partial<Cohort>) => {
    try {
      setLoading(true);
      setError(null);
      
      await updateCohort(cohortId, cohortData);
      
      // Refresh the data after updating
      await fetchCohortsData(currentPage, pageSize);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update cohort';
      setError(errorMessage);
      throw err; // Re-throw so the UI can handle it
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, fetchCohortsData]);

  const handleDeleteCohort = useCallback(async (cohortIds: string | string[]) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await deleteCohort(cohortIds);
      
      // Refresh the data after deleting
      await fetchCohortsData(currentPage, pageSize);
      
      // Log success message
      const idsArray = Array.isArray(cohortIds) ? cohortIds : [cohortIds];
      console.log(`Successfully deleted ${idsArray.length} cohort(s):`, result.deleted_ids);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete cohort(s)';
      setError(errorMessage);
      throw err; // Re-throw so the UI can handle it
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, fetchCohortsData]);

  const handleSetPage = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handleSetPageSize = useCallback((size: number) => {
    setPageSize(size);
    setCurrentPage(1); // Reset to first page when changing page size
  }, []);

  // Fetch data when page or page size changes
  useEffect(() => {
    fetchCohortsData(currentPage, pageSize);
  }, [currentPage, pageSize, fetchCohortsData]);

  // Calculate pagination info
  const hasNextPage = currentPage * pageSize < totalCount;
  const hasPrevPage = currentPage > 1;

  return {
    cohorts,
    loading,
    error,
    totalCount,
    currentPage,
    pageSize,
    hasNextPage,
    hasPrevPage,
    refetch,
    createCohort: handleCreateCohort,
    updateCohort: handleUpdateCohort,
    deleteCohort: handleDeleteCohort,
    setPage: handleSetPage,
    setPageSize: handleSetPageSize,
  };
}
