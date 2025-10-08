import React from 'react';

import { Buttons } from '../../../components/buttons';
interface WindowBulkActionsProps {
  selectedCount: number;
  onBulkDelete: () => void;
  onClearSelection: () => void;
}

export default function WindowBulkActions({
  selectedCount,
  onBulkDelete,
  onClearSelection,
}: WindowBulkActionsProps) {
  if (selectedCount === 0) {
    return null;
  }

  const handleDeleteSelected = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedCount} submission window${selectedCount !== 1 ? 's' : ''}?`)) {
      onBulkDelete();
    }
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              {selectedCount} window{selectedCount !== 1 ? 's' : ''} selected
            </h3>
            <div className="mt-1 text-sm text-blue-700">
              <p>
                You can perform bulk actions on the selected submission windows.
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Buttons variant="text" color="add"onClick={onClearSelection}
            
          >
            Clear selection
          </Buttons>
          <Buttons variant="contained" color="error"onClick={handleDeleteSelected}
            
          >
            <svg
              className="-ml-1 mr-2 h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Delete {selectedCount} window{selectedCount !== 1 ? 's' : ''}
          </Buttons>
        </div>
      </div>
    </div>
  );
}
