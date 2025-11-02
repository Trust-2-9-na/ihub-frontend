import { apiClient } from './apiClient';
import { 
  TrashItem, 
  TrashFilters, 
  TrashStats, 
  TrashApiResponse, 
  RestoreRequest, 
  PermanentDeleteRequest 
} from '../../types/trash';

// Transform backend trash item to frontend format
const transformTrashItem = (backendItem: any): TrashItem => {
  return {
    id: backendItem.id || backendItem.item_id?.toString() || '',
    type: backendItem.type || backendItem.item_type || 'cohort',
    title: backendItem.title || backendItem.name || 'Untitled',
    description: backendItem.description || '',
    deletedAt: backendItem.deleted_at || backendItem.deletedAt || new Date().toISOString(),
    deletedBy: backendItem.deleted_by || backendItem.deletedBy || 'Unknown',
    originalData: backendItem.original_data || backendItem.originalData || {},
    status: backendItem.status || 'deleted'
  };
};

// Trash Management API
export const trashApi = {
  // GET /api/admin/trash - Get all deleted items
  async getTrashItems(filters?: TrashFilters): Promise<TrashApiResponse<TrashItem[]>> {
    
    try {
      const queryParams = new URLSearchParams();
      
      if (filters?.type && filters.type !== 'all') {
        queryParams.append('type', filters.type);
      }
      
      if (filters?.search) {
        queryParams.append('search', filters.search);
      }
      
      if (filters?.dateRange?.start) {
        queryParams.append('start_date', filters.dateRange.start);
      }
      
      if (filters?.dateRange?.end) {
        queryParams.append('end_date', filters.dateRange.end);
      }

      const endpoint = `/api/admin/trash${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await apiClient.get<any>(endpoint);
      
      console.log('📥 Trash items response:', response);
      
      if (response.success && response.data) {
        const transformedItems = Array.isArray(response.data) 
          ? response.data.map(transformTrashItem)
          : response.data.items?.map(transformTrashItem) || [];
        
        return {
          success: true,
          data: transformedItems,
          message: response.message || 'Trash items fetched successfully',
          status: response.status || 200,
          pagination: response.data.pagination
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to fetch trash items',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error fetching trash items:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch trash items',
        status: 500
      };
    }
  },

  // GET /api/admin/trash/stats - Get trash statistics
  async getTrashStats(): Promise<TrashApiResponse<TrashStats>> {
    console.log('📊 Fetching trash statistics');
    
    try {
      const response = await apiClient.get<any>('/api/admin/trash/stats');
      
      console.log('📥 Trash stats response:', response);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: {
            totalDeleted: response.data.total_deleted || 0,
            deletedCohorts: response.data.deleted_cohorts || 0,
            deletedProposals: response.data.deleted_proposals || 0,
            deletedWindows: response.data.deleted_windows || 0,
            recentlyDeleted: response.data.recently_deleted || 0
          },
          message: response.message || 'Trash statistics fetched successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to fetch trash statistics',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error fetching trash statistics:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to fetch trash statistics',
        status: 500
      };
    }
  },

  // POST /api/admin/trash/restore - Restore deleted items
  async restoreItems(request: RestoreRequest): Promise<TrashApiResponse<{ restored_ids: string[] }>> {
    console.log('♻️ Restoring items:', request);
    
    try {
      const response = await apiClient.post<any>('/api/admin/trash/restore', {
        item_ids: request.itemIds,
        type: request.type
      });
      
      console.log('📥 Restore response:', response);
      
      if (response.success) {
        return {
          success: true,
          data: { restored_ids: request.itemIds },
          message: response.message || 'Items restored successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to restore items',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error restoring items:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to restore items',
        status: 500
      };
    }
  },

  // DELETE /api/admin/trash/permanent - Permanently delete items
  async permanentDelete(request: PermanentDeleteRequest): Promise<TrashApiResponse<{ deleted_ids: string[] }>> {
    console.log('🗑️ Permanently deleting items:', request);
    
    try {
      const response = await apiClient.delete<any>('/api/admin/trash/permanent', {
        body: {
          item_ids: request.itemIds,
          type: request.type
        }
      });
      
      console.log('📥 Permanent delete response:', response);
      
      if (response.success) {
        return {
          success: true,
          data: { deleted_ids: request.itemIds },
          message: response.message || 'Items permanently deleted',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to permanently delete items',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error permanently deleting items:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to permanently delete items',
        status: 500
      };
    }
  },

  // POST /api/admin/trash/empty - Empty entire trash
  async emptyTrash(): Promise<TrashApiResponse<{ deleted_count: number }>> {
    console.log('🗑️ Emptying entire trash');
    
    try {
      const response = await apiClient.post<any>('/api/admin/trash/empty');
      
      console.log('📥 Empty trash response:', response);
      
      if (response.success) {
        return {
          success: true,
          data: { deleted_count: response.data?.deleted_count || 0 },
          message: response.message || 'Trash emptied successfully',
          status: response.status || 200
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to empty trash',
        status: response.status || 500
      };
    } catch (error) {
      console.error('❌ Error emptying trash:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to empty trash',
        status: 500
      };
    }
  }
};
