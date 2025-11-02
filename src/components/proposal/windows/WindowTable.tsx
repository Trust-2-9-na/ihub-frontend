import React from 'react';
import { ProposalWindow } from '../../types/window';

import { Buttons } from '../../buttons/index';
interface WindowTableProps {
  windows: ProposalWindow[];
  loading: boolean;
  onViewDetails: (window: ProposalWindow) => void;
  onEdit: (window: ProposalWindow) => void;
  onDelete: (windowId: string) => void;
  selectedWindows: string[];
  onSelectionChange: (windowId: string, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
  showSelection?: boolean;
}

export default function WindowTable({
  windows,
  loading,
  onViewDetails,
  onEdit,
  onDelete,
  selectedWindows,
  onSelectionChange,
  onSelectAll,
  showSelection = false,
}: WindowTableProps) {
  const getStatusBadge = (status: string) => {
    const statusClasses = {
      active: 'bg-green-100 text-green-800',
      upcoming: 'bg-blue-100 text-blue-800',
      expired: 'bg-red-100 text-red-800',
      inactive: 'bg-gray-100 text-gray-800',
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses] || statusClasses.inactive}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isWindowActive = (window: ProposalWindow) => {
    const now = new Date();
    const startDate = new Date(window.startDate);
    const deadline = new Date(window.deadline);
    
    return now >= startDate && now <= deadline && window.status === 'active';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading proposal windows...</p>
        </div>
      </div>
    );
  }

  if (windows.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-8 text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No proposal windows</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating a new proposal submission window.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {showSelection && (
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedWindows.length === windows.length && windows.length > 0}
                    onChange={(e) => onSelectAll(e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Cohort
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Start Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Deadline
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Submissions
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {windows.map((window) => (
              <tr key={window.id} className="hover:bg-gray-50">
                {showSelection && (
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedWindows.includes(window.id)}
                      onChange={(e) => onSelectionChange(window.id, e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </td>
                )}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {window.title}
                      </div>
                      {window.description && (
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {window.description}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {window.cohortId}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatDate(window.startDate)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatDate(window.deadline)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(window.status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex items-center">
                    <span className="text-sm">
                      {window.currentSubmissions || 0}
                      {window.maxSubmissions && ` / ${window.maxSubmissions}`}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end space-x-2">
                    <Buttons 
                      onClick={() => onViewDetails(window)}
                      variant="contained"
                      color="primary"
                      size="medium"
                    >
                      View
                    </Buttons>
                    <Buttons 
                      onClick={() => onEdit(window)}
                      variant="contained"
                      color="primary"
                      size="medium"
                    >
                      Edit
                    </Buttons>
                    <Buttons 
                      onClick={() => onDelete(window.id)}
                      variant="contained"
                      color="primary"
                      size="medium"
                    >
                      Delete
                    </Buttons>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
