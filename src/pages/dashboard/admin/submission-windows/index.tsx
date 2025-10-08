import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useWindowManagement } from '../../../../hooks/useWindowManagement';
import { WindowFilters, ProposalWindow } from '../../../../types/window';
import { 
  WindowManagementHeader, 
  WindowFilters as WindowFiltersComponent, 
  WindowTable, 
  WindowForm, 
  WindowDetailsModal, 
  WindowBulkActions 
} from '../../../../sections/admin-management/submission-windows';
import Toast from '../../../../components/common/Toast';

export default function AdminSubmissionWindowsPage() {
  const [filters, setFilters] = useState<WindowFilters>({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingWindow, setEditingWindow] = useState<ProposalWindow | null>(null);
  const [selectedWindow, setSelectedWindow] = useState<ProposalWindow | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedWindows, setSelectedWindows] = useState<string[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const {
    windows,
    loading,
    error,
    createWindow,
    updateWindow,
    deleteWindow,
    deleteWindows,
    refreshWindows,
  } = useWindowManagement(filters);

  const handleCreateWindow = async (data: any) => {
    const success = await createWindow(data);
    if (success) {
      setShowCreateForm(false);
      setToast({ message: 'Submission window created successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to create submission window. Please try again.', type: 'error' });
    }
    return success;
  };

  const handleUpdateWindow = async (data: any) => {
    if (!editingWindow) return false;
    
    const success = await updateWindow(editingWindow.id, data);
    if (success) {
      setEditingWindow(null);
      setToast({ message: 'Submission window updated successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to update submission window. Please try again.', type: 'error' });
    }
    return success;
  };

  const handleDeleteWindow = async (windowId: string) => {
    const success = await deleteWindow(windowId);
    if (success) {
      setToast({ message: 'Submission window deleted successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to delete submission window. Please try again.', type: 'error' });
    }
    return success;
  };

  const handleBulkDelete = async () => {
    if (selectedWindows.length === 0) return;
    
    const success = await deleteWindows(selectedWindows);
    if (success) {
      setSelectedWindows([]);
      setToast({ message: `${selectedWindows.length} submission windows deleted successfully!`, type: 'success' });
    } else {
      setToast({ message: 'Failed to delete selected submission windows. Please try again.', type: 'error' });
    }
    return success;
  };

  const handleViewWindow = (window: ProposalWindow) => {
    setSelectedWindow(window);
    setShowDetailsModal(true);
  };

  const handleEditWindow = (window: ProposalWindow) => {
    setEditingWindow(window);
    setShowCreateForm(true);
  };

  const handleFiltersChange = (newFilters: WindowFilters) => {
    setFilters(newFilters);
  };

  const handleRefresh = () => {
    refreshWindows();
    setToast({ message: 'Data refreshed successfully!', type: 'success' });
  };

  const handleCloseForm = () => {
    setShowCreateForm(false);
    setEditingWindow(null);
  };

  const handleCloseDetails = () => {
    setShowDetailsModal(false);
    setSelectedWindow(null);
  };

  const handleSelectWindow = (windowId: string, selected: boolean) => {
    if (selected) {
      setSelectedWindows(prev => [...prev, windowId]);
    } else {
      setSelectedWindows(prev => prev.filter(id => id !== windowId));
    }
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedWindows(windows.map(w => w.id));
    } else {
      setSelectedWindows([]);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          <div className="space-y-6 p-6">
            {/* Header */}
            <WindowManagementHeader
              onCreateWindow={() => setShowCreateForm(true)}
              onRefresh={handleRefresh}
              loading={loading}
            />

            {/* Filters */}
            <WindowFiltersComponent
              filters={filters}
              onFiltersChange={handleFiltersChange}
            />

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{error}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Bulk Actions */}
            {selectedWindows.length > 0 && (
              <WindowBulkActions
                selectedCount={selectedWindows.length}
                onBulkDelete={handleBulkDelete}
                onClearSelection={() => setSelectedWindows([])}
              />
            )}

            {/* Windows Table */}
            <WindowTable
              windows={windows}
              loading={loading}
              onViewWindow={handleViewWindow}
              onEditWindow={handleEditWindow}
              onDeleteWindow={handleDeleteWindow}
              onSelectWindow={handleSelectWindow}
              onSelectAll={handleSelectAll}
              selectedWindows={selectedWindows}
            />

            {/* Create/Edit Form Modal */}
            {showCreateForm && (
              <WindowForm
                window={editingWindow}
                onSubmit={editingWindow ? handleUpdateWindow : handleCreateWindow}
                onCancel={handleCloseForm}
                title={editingWindow ? 'Edit Submission Window' : 'Create New Submission Window'}
              />
            )}

            {/* Details Modal */}
            {showDetailsModal && selectedWindow && (
              <WindowDetailsModal
                window={selectedWindow}
                onClose={handleCloseDetails}
                onEdit={() => {
                  setShowDetailsModal(false);
                  handleEditWindow(selectedWindow);
                }}
                onDelete={() => {
                  setShowDetailsModal(false);
                  handleDeleteWindow(selectedWindow.id);
                }}
              />
            )}

            {/* Toast Notifications */}
            {toast && (
              <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
              />
            )}
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
