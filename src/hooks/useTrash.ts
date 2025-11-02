import { useState, useCallback } from 'react';
import { trashApi } from '../lib/api/trash';
import { TrashItem, TrashFilters, TrashStats } from '../types/trash';

export function useTrash(filters?: TrashFilters) {
  const [items, setItems] = useState<TrashItem[]>([]);
  const [stats, setStats] = useState<TrashStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load trash items
  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await trashApi.getTrashItems(filters);
      if (response.success && response.data) {
        setItems(response.data);
      } else {
        setError(response.message || 'Failed to load trash items');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trash items');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Load trash statistics
  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    
    try {
      const response = await trashApi.getTrashStats();
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (err) {
      console.error('Failed to load trash statistics:', err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Restore items
  const restoreItems = useCallback(async (itemIds: string[], itemType: 'cohort' | 'proposal' | 'submission-window') => {
    setError(null);
    
    try {
      const response = await trashApi.restoreItems({
        itemIds,
        type: itemType
      });
      
      if (response.success) {
        // Reload items and stats after successful restoration
        await Promise.all([loadItems(), loadStats()]);
        return { success: true, message: response.message };
      } else {
        setError(response.message || 'Failed to restore items');
        return { success: false, message: response.message };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to restore items';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    }
  }, [loadItems, loadStats]);

  // Permanently delete items
  const permanentDelete = useCallback(async (itemIds: string[], itemType: 'cohort' | 'proposal' | 'submission-window') => {
    setError(null);
    
    try {
      const response = await trashApi.permanentDelete({
        itemIds,
        type: itemType
      });
      
      if (response.success) {
        // Reload items and stats after successful deletion
        await Promise.all([loadItems(), loadStats()]);
        return { success: true, message: response.message };
      } else {
        setError(response.message || 'Failed to permanently delete items');
        return { success: false, message: response.message };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to permanently delete items';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    }
  }, [loadItems, loadStats]);

  // Empty trash
  const emptyTrash = useCallback(async () => {
    setError(null);
    
    try {
      const response = await trashApi.emptyTrash();
      
      if (response.success) {
        // Reload items and stats after successful emptying
        await Promise.all([loadItems(), loadStats()]);
        return { success: true, message: response.message };
      } else {
        setError(response.message || 'Failed to empty trash');
        return { success: false, message: response.message };
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to empty trash';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    }
  }, [loadItems, loadStats]);

  // Refresh all data
  const refresh = useCallback(async () => {
    await Promise.all([loadItems(), loadStats()]);
  }, [loadItems, loadStats]);

  return {
    items,
    stats,
    loading,
    statsLoading,
    error,
    loadItems,
    loadStats,
    restoreItems,
    permanentDelete,
    emptyTrash,
    refresh
  };
}


