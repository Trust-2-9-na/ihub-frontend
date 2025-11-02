import { useState, useEffect, useCallback } from 'react';
import { getStudentCohorts } from '../lib/api/cohorts';
import { CohortAPI } from '../lib/api/cohorts';

interface UseStudentCohortsReturn {
  cohorts: CohortAPI[];
  loading: boolean;
  error: string | null;
  refreshCohorts: () => Promise<void>;
}

export function useStudentCohorts(): UseStudentCohortsReturn {
  const [cohorts, setCohorts] = useState<CohortAPI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch student cohorts
  const fetchCohorts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔍 Fetching student cohorts...');
      const data = await getStudentCohorts();
      
      console.log('✅ Student cohorts fetched successfully:', data, 'type:', typeof data, 'isArray:', Array.isArray(data));
      
      // Ensure data is an array
      if (Array.isArray(data)) {
        setCohorts(data);
      } else {
        console.warn('⚠️ API returned non-array data:', data);
        setCohorts([]);
        setError('Invalid data format received from server');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch student cohorts';
      console.error('❌ Error fetching student cohorts:', err);
      setError(errorMessage);
      setCohorts([]); // Ensure cohorts is always an array
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh cohorts manually
  const refreshCohorts = useCallback(async () => {
    await fetchCohorts();
  }, [fetchCohorts]);

  // Initial load
  useEffect(() => {
    fetchCohorts();
  }, [fetchCohorts]);

  return {
    cohorts,
    loading,
    error,
    refreshCohorts,
  };
}
