import { useState, useEffect, useCallback } from 'react';
import { adminWindowApi } from '../lib/api/windows';
import { ProposalWindow, WindowFilters, CreateProposalWindowRequest, UpdateProposalWindowRequest } from '../types/window';

export const useWindowManagement = (filters: WindowFilters = {}) => {
  const [windows, setWindows] = useState<ProposalWindow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWindows = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Fetching windows with filters:', filters);
      const response = await adminWindowApi.getWindows(filters);
      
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
  }, [filters]);

  const createWindow = useCallback(async (data: CreateProposalWindowRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Creating window with data:', data);
      const response = await adminWindowApi.createWindow(data);
      
      if (response.success && response.data) {
        console.log('✅ Window created successfully:', response.data);
        setWindows(prev => [response.data!, ...prev]);
        return true;
      } else {
        console.error('❌ Failed to create window:', response.message);
        setError(response.message || 'Failed to create proposal window');
        return false;
      }
    } catch (err) {
      console.error('❌ Error creating window:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while creating the window');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateWindow = useCallback(async (windowId: string, data: UpdateProposalWindowRequest): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Updating window with data:', data);
      const response = await adminWindowApi.updateWindow(windowId, data);
      
      if (response.success && response.data) {
        console.log('✅ Window updated successfully:', response.data);
        setWindows(prev => prev.map(window => 
          window.id === windowId ? response.data! : window
        ));
        return true;
      } else {
        console.error('❌ Failed to update window:', response.message);
        setError(response.message || 'Failed to update proposal window');
        return false;
      }
    } catch (err) {
      console.error('❌ Error updating window:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while updating the window');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteWindow = useCallback(async (windowId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🗑️ Deleting window:', windowId);
      const response = await adminWindowApi.deleteWindow(windowId);
      
      if (response.success) {
        console.log('✅ Window deleted successfully');
        setWindows(prev => prev.filter(window => window.id !== windowId));
        return true;
      } else {
        console.error('❌ Failed to delete window:', response.message);
        setError(response.message || 'Failed to delete proposal window');
        return false;
      }
    } catch (err) {
      console.error('❌ Error deleting window:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while deleting the window');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteWindows = useCallback(async (windowIds: string[]): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🗑️ Deleting multiple windows:', windowIds);
      const response = await adminWindowApi.deleteWindows(windowIds);
      
      if (response.success) {
        console.log('✅ Windows deleted successfully');
        setWindows(prev => prev.filter(window => !windowIds.includes(window.id)));
        return true;
      } else {
        console.error('❌ Failed to delete windows:', response.message);
        setError(response.message || 'Failed to delete proposal windows');
        return false;
      }
    } catch (err) {
      console.error('❌ Error deleting windows:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while deleting the windows');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const archiveWindow = useCallback(async (windowId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('📦 Archiving window:', windowId);
      const response = await adminWindowApi.archiveWindow(windowId);
      
      if (response.success) {
        console.log('✅ Window archived successfully');
        setWindows(prev => prev.filter(window => window.id !== windowId));
        return true;
      } else {
        console.error('❌ Failed to archive window:', response.message);
        setError(response.message || 'Failed to archive proposal window');
        return false;
      }
    } catch (err) {
      console.error('❌ Error archiving window:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while archiving the window');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const archiveWindows = useCallback(async (windowIds: string[]): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('📦 Archiving multiple windows:', windowIds);
      const response = await adminWindowApi.archiveWindows(windowIds);
      
      if (response.success) {
        console.log('✅ Windows archived successfully');
        setWindows(prev => prev.filter(window => !windowIds.includes(window.id)));
        return true;
      } else {
        console.error('❌ Failed to archive windows:', response.message);
        setError(response.message || 'Failed to archive proposal windows');
        return false;
      }
    } catch (err) {
      console.error('❌ Error archiving windows:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while archiving the windows');
      return false;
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
    createWindow,
    updateWindow,
    deleteWindow,
    deleteWindows,
    archiveWindow,
    archiveWindows,
    refreshWindows,
  };
};
