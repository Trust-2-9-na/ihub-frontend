import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../../context/AuthContext';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import Toast from '../../../../../components/common/Toast';
import { Buttons } from '../../../../../components/buttons';
import TrashStats from '../../../../../components/admin/TrashStats';
import TrashFilters from '../../../../../components/admin/TrashFilters';
import TrashTable from '../../../../../components/admin/TrashTable';
import { trashApi } from '../../../../../lib/api/trash';
import { TrashItem, TrashFilters as TrashFiltersType, TrashStats as TrashStatsType } from '../../../../../types/trash';
import { 
  Trash2, 
  RotateCcw, 
  AlertTriangle,
  RefreshCw,
  TrashIcon
} from 'lucide-react';

export default function OperationsAdminTrashPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<TrashItem[]>([]);
  const [stats, setStats] = useState<TrashStatsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [filters, setFilters] = useState<TrashFiltersType>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [showEmptyConfirm, setShowEmptyConfirm] = useState(false);

  // Load trash items
  const loadTrashItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await trashApi.getTrashItems(filters);
      if (response.success && response.data) {
        setItems(response.data);
      } else {
        setToast({ 
          message: response.message || 'Failed to load trash items', 
          type: 'error' 
        });
      }
    } catch (error) {
      setToast({ 
        message: 'Failed to load trash items', 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Load trash statistics
  const loadTrashStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const response = await trashApi.getTrashStats();
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Failed to load trash statistics:', error);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Load data on component mount and when filters change
  useEffect(() => {
    loadTrashItems();
  }, [loadTrashItems]);

  useEffect(() => {
    loadTrashStats();
  }, [loadTrashStats]);

  // Handle filter changes
  const handleFiltersChange = (newFilters: TrashFiltersType) => {
    setFilters(newFilters);
    setSelectedItems([]); // Clear selection when filters change
  };

  const handleClearFilters = () => {
    setFilters({});
    setSelectedItems([]);
  };

  // Handle item restoration
  const handleRestore = async (itemIds: string[]) => {
    if (itemIds.length === 0) return;

    try {
      // Determine the type from the first selected item
      const firstItem = items.find(item => itemIds.includes(item.id));
      if (!firstItem) return;

      const response = await trashApi.restoreItems({
        itemIds,
        type: firstItem.type
      });

      if (response.success) {
        setToast({ 
          message: `${itemIds.length} item(s) restored successfully`, 
          type: 'success' 
        });
        setSelectedItems([]);
        await loadTrashItems();
        await loadTrashStats();
      } else {
        setToast({ 
          message: response.message || 'Failed to restore items', 
          type: 'error' 
        });
      }
    } catch (error) {
      setToast({ 
        message: 'Failed to restore items', 
        type: 'error' 
      });
    }
  };

  // Handle permanent deletion
  const handlePermanentDelete = async (itemIds: string[]) => {
    if (itemIds.length === 0) return;

    try {
      // Determine the type from the first selected item
      const firstItem = items.find(item => itemIds.includes(item.id));
      if (!firstItem) return;

      const response = await trashApi.permanentDelete({
        itemIds,
        type: firstItem.type
      });

      if (response.success) {
        setToast({ 
          message: `${itemIds.length} item(s) permanently deleted`, 
          type: 'success' 
        });
        setSelectedItems([]);
        await loadTrashItems();
        await loadTrashStats();
      } else {
        setToast({ 
          message: response.message || 'Failed to permanently delete items', 
          type: 'error' 
        });
      }
    } catch (error) {
      setToast({ 
        message: 'Failed to permanently delete items', 
        type: 'error' 
      });
    }
  };

  // Handle empty trash
  const handleEmptyTrash = async () => {
    try {
      const response = await trashApi.emptyTrash();
      if (response.success) {
        setToast({ 
          message: `Trash emptied successfully. ${response.data?.deleted_count || 0} items deleted.`, 
          type: 'success' 
        });
        setSelectedItems([]);
        setShowEmptyConfirm(false);
        await loadTrashItems();
        await loadTrashStats();
      } else {
        setToast({ 
          message: response.message || 'Failed to empty trash', 
          type: 'error' 
        });
      }
    } catch (error) {
      setToast({ 
        message: 'Failed to empty trash', 
        type: 'error' 
      });
    }
  };

  // Handle view details
  const handleViewDetails = (item: TrashItem) => {
    // For now, just show an alert with the item details
    // In a real implementation, this would open a modal or navigate to a details page
    alert(`Item Details:\n\nTitle: ${item.title}\nType: ${item.type}\nDeleted: ${new Date(item.deletedAt).toLocaleString()}\nDeleted By: ${item.deletedBy}`);
  };

  // Handle refresh
  const handleRefresh = async () => {
    setToast({ message: 'Refreshing trash data...', type: 'info' });
    await Promise.all([loadTrashItems(), loadTrashStats()]);
    setToast({ message: 'Trash data refreshed successfully!', type: 'success' });
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard 
        privilegeId="ops_admin_access" 
        requireOpsAdmin={true}
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <Trash2 size={64} className="mx-auto text-gray-400 mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
              <p className="text-gray-600 mb-4">
                You need Operations Admin privileges to access the trash.
              </p>
            </div>
          </div>
        }
      >
        <DashboardLayout>
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center space-x-3">
                  <Trash2 className="h-8 w-8 text-red-600" />
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Trash Management</h1>
                    <p className="mt-1 text-sm text-gray-500">
                      Manage deleted cohorts, proposals, and submission windows
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 sm:mt-0 flex space-x-3">
                <Buttons
                  onClick={handleRefresh}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <RefreshCw size={16} className="mr-2" />
                  Refresh
                </Buttons>
                {items.length > 0 && (
                  <Buttons
                    onClick={() => setShowEmptyConfirm(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                  >
                    <TrashIcon size={16} className="mr-2" />
                    Empty Trash
                  </Buttons>
                )}
              </div>
            </div>

            {/* Statistics */}
            {stats && <TrashStats stats={stats} loading={statsLoading} />}

            {/* Filters */}
            <TrashFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onClearFilters={handleClearFilters}
            />

            {/* Trash Table */}
            <TrashTable
              items={items}
              loading={loading}
              selectedItems={selectedItems}
              onSelectionChange={setSelectedItems}
              onRestore={handleRestore}
              onPermanentDelete={handlePermanentDelete}
              onViewDetails={handleViewDetails}
            />

            {/* Empty Trash Confirmation Modal */}
            {showEmptyConfirm && (
              <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                  <div className="mt-3 text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mt-4">
                      Empty Trash
                    </h3>
                    <div className="mt-2 px-7 py-3">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to permanently delete all items in the trash? 
                        This action cannot be undone.
                      </p>
                    </div>
                    <div className="items-center px-4 py-3">
                      <div className="flex space-x-3">
                        <Buttons
                          onClick={handleEmptyTrash}
                          className="px-4 py-2 bg-red-600 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                        >
                          Yes, Empty Trash
                        </Buttons>
                        <Buttons
                          onClick={() => setShowEmptyConfirm(false)}
                          className="px-4 py-2 bg-gray-300 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        >
                          Cancel
                        </Buttons>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Toast */}
            {toast && (
              <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
              />
            )}
          </div>
        </DashboardLayout>
      </PrivilegeGuard>
    </ProtectedRoute>
  );
}


