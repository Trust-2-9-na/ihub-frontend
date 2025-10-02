import React from 'react';
import { Cohort } from '../../../types/cohort';

interface CohortDetailsModalProps {
  cohort: Cohort;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function CohortDetailsModal({ 
  cohort, 
  onClose, 
  onEdit, 
  onDelete 
}: CohortDetailsModalProps) {
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { color: 'bg-green-100 text-green-800', label: 'Active' },
      inactive: { color: 'bg-gray-100 text-gray-800', label: 'Inactive' },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900">{cohort.name}</h3>
              <div className="mt-1 flex items-center space-x-2">
                {getStatusBadge(cohort.status)}
                {cohort.department && (
                  <span className="text-sm text-gray-500">• {cohort.department}</span>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="space-y-6">
            {/* Description */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Description</h4>
              <p className="text-sm text-gray-600">{cohort.description}</p>
            </div>

            {/* Key Information */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Start Date</h4>
                <p className="text-sm text-gray-600">{formatDate(cohort.startDate)}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">End Date</h4>
                <p className="text-sm text-gray-600">{formatDate(cohort.endDate)}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Current Members</h4>
                <p className="text-sm text-gray-600">
                  {cohort.currentMembers || 0}
                  {cohort.maxMembers && ` / ${cohort.maxMembers}`}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Program</h4>
                <p className="text-sm text-gray-600">{cohort.program || 'Not specified'}</p>
              </div>
            </div>

            {/* Tags */}
            {cohort.tags && cohort.tags.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {cohort.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Metadata */}
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Metadata</h4>
              <div className="grid grid-cols-1 gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Created:</span>
                  <span className="text-gray-900">{formatDateTime(cohort.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Last Updated:</span>
                  <span className="text-gray-900">{formatDateTime(cohort.updatedAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Created By:</span>
                  <span className="text-gray-900">{cohort.createdBy}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                onClick={onDelete}
                className="px-4 py-2 border border-red-300 rounded-md shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Delete
              </button>
              <button
                onClick={onEdit}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Edit Cohort
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
