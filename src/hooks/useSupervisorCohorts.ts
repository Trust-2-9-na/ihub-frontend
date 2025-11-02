import { useState, useEffect, useCallback } from 'react';
import { 
  fetchSupervisorCohorts, 
  fetchSupervisorCohortById, 
  transformSupervisorAssignment,
  transformSupervisorCohortAPI,
  SupervisorCohortsResponse,
  SupervisorAssignment,
  SupervisorCohortAPI,
  Cohort
} from '../lib/api/cohorts';

export interface UseSupervisorCohortsOptions {
  page?: number;
  pageSize?: number;
  autoFetch?: boolean;
}

export interface UseSupervisorCohortsReturn {
  // Data
  cohorts: Cohort[];
  rawAssignments: SupervisorAssignment[];
  totalCount: number;
  
  // Loading states
  loading: boolean;
  loadingSingle: boolean;
  
  // Error states
  error: string | null;
  
  // Pagination
  currentPage: number;
  pageSize: number;
  totalPages: number;
  
  // Actions
  fetchCohorts: (page?: number, pageSize?: number) => Promise<void>;
  fetchCohortById: (cohortId: string) => Promise<Cohort | null>;
  refreshCohorts: () => Promise<void>;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  
  // Utility
  clearError: () => void;
}

export function useSupervisorCohorts(options: UseSupervisorCohortsOptions = {}): UseSupervisorCohortsReturn {
  const {
    page: initialPage = 1,
    pageSize: initialPageSize = 10,
    autoFetch = true
  } = options;

  // State
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [rawAssignments, setRawAssignments] = useState<SupervisorAssignment[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingSingle, setLoadingSingle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  // Calculate total pages
  const totalPages = Math.ceil(totalCount / pageSize);

  // Fetch cohorts function
  const fetchCohorts = useCallback(async (page?: number, size?: number) => {
    const targetPage = page ?? currentPage;
    const targetPageSize = size ?? pageSize;
    
    setLoading(true);
    setError(null);
    
    try {
      console.log(`🔍 useSupervisorCohorts: Fetching cohorts (page: ${targetPage}, size: ${targetPageSize})`);
      
      const response: SupervisorCohortsResponse = await fetchSupervisorCohorts(targetPage, targetPageSize);
      
      console.log(`📥 useSupervisorCohorts: Received response:`, {
        success: true,
        assignmentCount: response.data.assignments.length,
        totalCount: response.data.assignments.length // Since we don't have total_count in the response
      });

      // Transform API data to internal format
      const transformedCohorts = response.data.assignments.map(transformSupervisorAssignment);
      
      setCohorts(transformedCohorts);
      setRawAssignments(response.data.assignments);
      setTotalCount(response.data.assignments.length);
      setCurrentPage(targetPage);
      setPageSizeState(targetPageSize);
      
      console.log(`✅ useSupervisorCohorts: Successfully loaded ${transformedCohorts.length} cohorts`);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch supervisor cohorts';
      console.error('❌ useSupervisorCohorts: Error fetching cohorts:', errorMessage);
      setError(errorMessage);
      setCohorts([]);
      setRawAssignments([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize]);

  // Fetch single cohort by ID
  const fetchCohortById = useCallback(async (cohortId: string): Promise<Cohort | null> => {
    setLoadingSingle(true);
    setError(null);
    
    try {
      console.log(`🔍 useSupervisorCohorts: Fetching single cohort ${cohortId}`);
      
      const rawCohort = await fetchSupervisorCohortById(cohortId);
      const transformedCohort = transformSupervisorCohortAPI(rawCohort);
      
      console.log(`✅ useSupervisorCohorts: Successfully loaded cohort ${cohortId}`);
      
      return transformedCohort;
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : `Failed to fetch cohort ${cohortId}`;
      console.error(`❌ useSupervisorCohorts: Error fetching cohort ${cohortId}:`, errorMessage);
      setError(errorMessage);
      return null;
    } finally {
      setLoadingSingle(false);
    }
  }, []);

  // Refresh cohorts (re-fetch current page)
  const refreshCohorts = useCallback(async () => {
    await fetchCohorts(currentPage, pageSize);
  }, [fetchCohorts, currentPage, pageSize]);

  // Set page
  const setPage = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }, [totalPages]);

  // Set page size
  const setPageSize = useCallback((size: number) => {
    if (size > 0) {
      setPageSizeState(size);
      setCurrentPage(1); // Reset to first page when changing page size
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Auto-fetch on mount and when dependencies change
  useEffect(() => {
    if (autoFetch) {
      fetchCohorts(currentPage, pageSize);
    }
  }, [autoFetch]); // Only depend on autoFetch to avoid infinite loops

  // Fetch when page or pageSize changes
  useEffect(() => {
    if (autoFetch) {
      fetchCohorts(currentPage, pageSize);
    }
  }, [currentPage, pageSize, autoFetch, fetchCohorts]);

  return {
    // Data
    cohorts,
    rawAssignments,
    totalCount,
    
    // Loading states
    loading,
    loadingSingle,
    
    // Error states
    error,
    
    // Pagination
    currentPage,
    pageSize,
    totalPages,
    
    // Actions
    fetchCohorts,
    fetchCohortById,
    refreshCohorts,
    setPage,
    setPageSize,
    
    // Utility
    clearError,
  };
}

// Hook for managing a single supervisor cohort
export interface UseSupervisorCohortOptions {
  cohortId: string;
  autoFetch?: boolean;
}

export interface UseSupervisorCohortReturn {
  cohort: Cohort | null;
  rawCohort: SupervisorCohortAPI | null;
  loading: boolean;
  error: string | null;
  fetchCohort: () => Promise<void>;
  clearError: () => void;
}

export function useSupervisorCohort(options: UseSupervisorCohortOptions): UseSupervisorCohortReturn {
  const { cohortId, autoFetch = true } = options;
  
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [rawCohort, setRawCohort] = useState<SupervisorCohortAPI | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCohort = useCallback(async () => {
    if (!cohortId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      console.log(`🔍 useSupervisorCohort: Fetching cohort ${cohortId}`);
      
      const rawCohortData = await fetchSupervisorCohortById(cohortId);
      const transformedCohort = transformSupervisorCohortAPI(rawCohortData);
      
      setCohort(transformedCohort);
      setRawCohort(rawCohortData);
      
      console.log(`✅ useSupervisorCohort: Successfully loaded cohort ${cohortId}`);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : `Failed to fetch cohort ${cohortId}`;
      console.error(`❌ useSupervisorCohort: Error fetching cohort ${cohortId}:`, errorMessage);
      setError(errorMessage);
      setCohort(null);
      setRawCohort(null);
    } finally {
      setLoading(false);
    }
  }, [cohortId]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Auto-fetch on mount and when cohortId changes
  useEffect(() => {
    if (autoFetch && cohortId) {
      fetchCohort();
    }
  }, [autoFetch, cohortId, fetchCohort]);

  return {
    cohort,
    rawCohort,
    loading,
    error,
    fetchCohort,
    clearError,
  };
}
