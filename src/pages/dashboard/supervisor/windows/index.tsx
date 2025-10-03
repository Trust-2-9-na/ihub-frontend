import React, { useState } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useWindowManagement } from '../../../../hooks/useWindowManagement';
import { WindowFilters, ProposalWindow } from '../../../../types/window';
import WindowManagementHeader from '../../../../components/supervisor/windows/WindowManagementHeader';
import WindowFiltersComponent from '../../../../components/supervisor/windows/WindowFilters';
import WindowTable from '../../../../components/supervisor/windows/WindowTable';
import WindowForm from '../../../../components/supervisor/windows/WindowForm';
import WindowDetailsModal from '../../../../components/supervisor/windows/WindowDetailsModal';
import WindowBulkActions from '../../../../components/supervisor/windows/WindowBulkActions';
import Toast from '../../../../components/common/Toast';

export default function SupervisorWindowsPage() {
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
      setToast({ message: 'Proposal window created successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to create proposal window. Please try again.', type: 'error' });
    }
    return success;
  };

  const handleUpdateWindow = async (data: any) => {
    if (!editingWindow) return false;
    const success = await updateWindow(editingWindow.id, data);
    if (success) {
      setEditingWindow(null);
      setToast({ message: 'Proposal window updated successfully!', type: 'success' });
    } else {
      setToast({ message: 'Failed to update proposal window. Please try again.', type: 'error' });
    }
    return success;
  };

  const handleDeleteWindow = async (windowId: string) => {
    if (window.confirm('Are you sure you want to delete this proposal window?')) {
      const success = await deleteWindow(windowId);
      if (success) {
        setToast({ message: 'Proposal window deleted successfully!', type: 'success' });
      } else {
        setToast({ message: 'Failed to delete proposal window. Please try again.', type: 'error' });
      }
    }
  };

  const handleDeleteSelectedWindows = async (windowIds: string[]) => {
    let success = false;
    
    if (windowIds.length === 1) {
      // Use single delete for one window
      console.log('🗑️ Using single delete for 1 window');
      success = await deleteWindow(windowIds[0]);
    } else {
      // Use bulk delete for multiple windows
      console.log('🗑️ Using bulk delete for', windowIds.length, 'windows');
      success = await deleteWindows(windowIds);
    }
    
    if (success) {
      setToast({ 
        message: `${windowIds.length} proposal window${windowIds.length !== 1 ? 's' : ''} deleted successfully!`, 
        type: 'success' 
      });
    } else {
      setToast({ 
        message: `Failed to delete ${windowIds.length} proposal window${windowIds.length !== 1 ? 's' : ''}. Please try again.`, 
        type: 'error' 
      });
    }
  };

  const handleSelectionChange = (windowId: string, selected: boolean) => {
    if (selected) {
      setSelectedWindows(prev => [...prev, windowId]);
    } else {
      setSelectedWindows(prev => prev.filter(id => id !== windowId));
    }
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedWindows(windows.map(window => window.id));
    } else {
      setSelectedWindows([]);
    }
  };

  const handleClearSelection = () => {
    setSelectedWindows([]);
  };

  const handleViewDetails = (window: ProposalWindow) => {
    setSelectedWindow(window);
    setShowDetailsModal(true);
  };

  const handleEditWindow = (window: ProposalWindow) => {
    setEditingWindow(window);
    setShowCreateForm(true);
  };

  return (
    <ProtectedRoute allowedRoles={['supervisor']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <WindowManagementHeader
            onCreateNew={() => setShowCreateForm(true)}
            onRefresh={refreshWindows}
            loading={loading}
          />

          {/* Filters */}
          <WindowFiltersComponent
            filters={filters}
            onFiltersChange={setFilters}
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
          <WindowBulkActions
            selectedWindows={selectedWindows}
            windows={windows}
            onDeleteSelected={handleDeleteSelectedWindows}
            onClearSelection={handleClearSelection}
            loading={loading}
          />

          {/* Windows Table */}
          <WindowTable
            windows={windows}
            loading={loading}
            onViewDetails={handleViewDetails}
            onEdit={handleEditWindow}
            onDelete={handleDeleteWindow}
            selectedWindows={selectedWindows}
            onSelectionChange={handleSelectionChange}
            onSelectAll={handleSelectAll}
            showSelection={true}
          />

          {/* Create/Edit Form Modal */}
          {showCreateForm && (
            <WindowForm
              window={editingWindow}
              onSubmit={editingWindow ? handleUpdateWindow : handleCreateWindow}
              onCancel={() => {
                setShowCreateForm(false);
                setEditingWindow(null);
              }}
              title={editingWindow ? 'Edit Proposal Window' : 'Create New Proposal Window'}
            />
          )}

          {/* Details Modal */}
          {showDetailsModal && selectedWindow && (
            <WindowDetailsModal
              window={selectedWindow}
              onClose={() => {
                setShowDetailsModal(false);
                setSelectedWindow(null);
              }}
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
      </DashboardLayout>
    </ProtectedRoute>
  );
}
