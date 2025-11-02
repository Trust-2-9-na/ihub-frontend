import { useState, useEffect, useCallback } from 'react';
import { fetchCohortById, transformCohortAPI, Cohort, CohortAPI } from '../lib/api/cohorts';

export interface UseCohortReturn {
  cohort: Cohort | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useCohort(cohortId: string | undefined): UseCohortReturn {
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCohortData = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const apiCohort: CohortAPI = await fetchCohortById(id);
      
      // Transform API data to our internal format
      const transformedCohort = transformCohortAPI(apiCohort);
      
      setCohort(transformedCohort);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch cohort';
      setError(errorMessage);
      console.error('Error fetching cohort:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const refetch = useCallback(async () => {
    if (cohortId) {
      await fetchCohortData(cohortId);
    }
  }, [cohortId, fetchCohortData]);

  // Fetch data when cohortId changes
  useEffect(() => {
    if (cohortId) {
      fetchCohortData(cohortId);
    } else {
      setCohort(null);
      setError(null);
    }
  }, [cohortId, fetchCohortData]);

  return {
    cohort,
    loading,
    error,
    refetch,
  };
}
