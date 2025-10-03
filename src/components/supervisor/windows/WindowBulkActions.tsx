import React from 'react';
import { ProposalWindow } from '../../../types/window';

interface WindowBulkActionsProps {
  selectedWindows: string[];
  windows: ProposalWindow[];
  onDeleteSelected: (windowIds: string[]) => void;
  onClearSelection: () => void;
  loading: boolean;
}

export default function WindowBulkActions({
  selectedWindows,
  windows,
  onDeleteSelected,
  onClearSelection,
  loading,
}: WindowBulkActionsProps) {
  if (selectedWindows.length === 0) {
    return null;
  }

  const selectedWindowsData = windows.filter(window => selectedWindows.includes(window.id));

  const handleDeleteSelected = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedWindows.length} proposal window${selectedWindows.length !== 1 ? 's' : ''}?`)) {
      onDeleteSelected(selectedWindows);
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
              {selectedWindows.length} window{selectedWindows.length !== 1 ? 's' : ''} selected
            </h3>
            <div className="mt-1 text-sm text-blue-700">
              <p>
                Selected: {selectedWindowsData.map(window => window.title).join(', ')}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={onClearSelection}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Clear selection
          </button>
          <button
            onClick={handleDeleteSelected}
            disabled={loading}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              className={`-ml-1 mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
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
            {loading ? 'Deleting...' : `Delete ${selectedWindows.length} window${selectedWindows.length !== 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}
