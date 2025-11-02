import { useState, useEffect, useCallback } from 'react';
import { studentWindowApi, ProposalWindow as StudentSubmissionWindow, isWindowAcceptingSubmissions, getTimeRemaining } from '../lib/api/windows';

export interface UseStudentSubmissionWindowsReturn {
  windows: StudentSubmissionWindow[];
  activeWindows: StudentSubmissionWindow[];
  upcomingWindows: StudentSubmissionWindow[];
  closedWindows: StudentSubmissionWindow[];
  loading: boolean;
  error: string | null;
  refreshWindows: () => Promise<void>;
  getWindowById: (windowId: string) => StudentSubmissionWindow | undefined;
  isWindowActive: (windowId: string) => boolean;
  getTimeRemainingForWindow: (windowId: string) => ReturnType<typeof getTimeRemaining> | null;
}

export const useStudentSubmissionWindows = (): UseStudentSubmissionWindowsReturn => {
  const [windows, setWindows] = useState<StudentSubmissionWindow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWindows = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await studentWindowApi.getAvailableWindows();
      if (res.success && res.data) {
        setWindows(res.data);
      } else {
        setWindows([]);
        setError(res.message || 'Failed to load submission windows');
      }
    } catch (err) {
      console.error('❌ Error loading submission windows:', err);
      setError('Failed to load submission windows');
      setWindows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshWindows = useCallback(async () => {
    await fetchWindows();
  }, [fetchWindows]);

  const getWindowById = useCallback((windowId: string): StudentSubmissionWindow | undefined => {
    return windows.find(window => window.id === windowId);
  }, [windows]);

  const isWindowActive = useCallback((windowId: string): boolean => {
    const window = getWindowById(windowId);
    return window ? isWindowAcceptingSubmissions(window) : false;
  }, [getWindowById]);

  const getTimeRemainingForWindow = useCallback((windowId: string) => {
    const window = getWindowById(windowId);
    return window ? getTimeRemaining(window.deadline) : null;
  }, [getWindowById]);

  // Computed properties
  const activeWindows = windows.filter(window => window.status === 'active');
  const upcomingWindows = windows.filter(window => window.status === 'upcoming');
  const closedWindows = windows.filter(window => window.status === 'closed');

  // Fetch windows on mount
  useEffect(() => {
    fetchWindows();
  }, [fetchWindows]);

  return {
    windows,
    activeWindows,
    upcomingWindows,
    closedWindows,
    loading,
    error,
    refreshWindows,
    getWindowById,
    isWindowActive,
    getTimeRemainingForWindow
  };
};
