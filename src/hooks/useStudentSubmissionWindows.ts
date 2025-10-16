import { useState, useEffect, useCallback } from 'react';
import { studentWindowApi, StudentSubmissionWindow, getWindowStatus, isWindowAcceptingSubmissions, getTimeRemaining } from '../lib/api/studentWindows';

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
      
      console.log('🔍 Using dummy submission windows data');
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Dummy data
      const dummyWindows: StudentSubmissionWindow[] = [
        {
          id: '1',
          title: 'Fall 2024 Research Proposals',
          description: 'Main submission window for Fall 2024 research projects',
          startDate: '2024-09-01T00:00:00Z',
          deadline: '2024-12-15T23:59:59Z',
          status: 'active',
          school: 'Computer Science',
          program: 'Undergraduate',
          yearOfStudy: 'All',
          createdBy: 'Operations Admin',
          createdAt: '2024-08-01T00:00:00Z',
          requirements: [
            'Project proposal document (PDF)',
            'Technical specifications',
            'Timeline and milestones',
            'Budget estimation'
          ]
        },
        {
          id: '2',
          title: 'Spring 2025 Early Submission',
          description: 'Early submission window for Spring 2025 projects',
          startDate: '2025-01-15T00:00:00Z',
          deadline: '2025-04-30T23:59:59Z',
          status: 'upcoming',
          school: 'Engineering',
          program: 'Graduate',
          yearOfStudy: 'All',
          createdBy: 'Operations Admin',
          createdAt: '2024-08-01T00:00:00Z',
          requirements: [
            'Project proposal document (PDF)',
            'Technical specifications',
            'Timeline and milestones',
            'Budget estimation',
            'Risk assessment'
          ]
        },
        {
          id: '3',
          title: 'Summer 2024 Research Window',
          description: 'Summer research projects submission window',
          startDate: '2024-06-01T00:00:00Z',
          deadline: '2024-08-31T23:59:59Z',
          status: 'closed',
          school: 'All Schools',
          program: 'All Programs',
          yearOfStudy: 'All',
          createdBy: 'Operations Admin',
          createdAt: '2024-05-01T00:00:00Z',
          requirements: [
            'Project proposal document (PDF)',
            'Technical specifications',
            'Timeline and milestones'
          ]
        }
      ];
      
      console.log('✅ Dummy windows loaded:', dummyWindows);
      setWindows(dummyWindows);
    } catch (err) {
      console.error('❌ Error loading dummy windows:', err);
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
