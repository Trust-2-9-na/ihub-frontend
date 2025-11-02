import { useState, useEffect, useCallback } from 'react';
import { studentWindowApi } from '../lib/api/windows';
import { ProposalWindow } from '../types/window';

export const useStudentProposals = () => {
  const [windows, setWindows] = useState<ProposalWindow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWindows = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Fetching proposal windows for student');
      const response = await studentWindowApi.getWindows();
      
      if (response.success && response.data) {
        console.log('✅ Windows fetched successfully:', response.data);
        setWindows(response.data);
      } else {
        console.error('❌ Failed to fetch windows:', response.message);
        setError(response.message || 'Failed to fetch proposal windows');
      }
    } catch (err) {
      console.error('❌ Error fetching windows:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while fetching windows');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshWindows = useCallback(() => {
    fetchWindows();
  }, [fetchWindows]);

  useEffect(() => {
    fetchWindows();
  }, [fetchWindows]);

  return {
    windows,
    loading,
    error,
    refreshWindows,
  };
};
