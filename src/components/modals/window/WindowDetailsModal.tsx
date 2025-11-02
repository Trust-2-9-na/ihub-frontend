import React from 'react';
import { ProposalWindow } from '../../../types/window';

import { Buttons } from '../../buttons/index';
interface WindowDetailsModalProps {
  window: ProposalWindow;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function WindowDetailsModal({ 
  window, 
  onClose, 
  onEdit, 
  onDelete 
}: WindowDetailsModalProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      active: 'bg-green-100 text-green-800',
      upcoming: 'bg-blue-100 text-blue-800',
      expired: 'bg-red-100 text-red-800',
      inactive: 'bg-gray-100 text-gray-800',
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[status as keyof typeof statusClasses] || statusClasses.inactive}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const isWindowActive = () => {
    const now = new Date();
    const startDate = new Date(window.startDate);
    const deadline = new Date(window.deadline);
    
    return now >= startDate && now <= deadline && window.status === 'active';
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">Window Details</h3>
            <Buttons onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Buttons>
          </div>

          {/* Content */}
          <div className="space-y-6">
            {/* Title and Status */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xl font-semibold text-gray-900">{window.title}</h4>
                {getStatusBadge(window.status)}
              </div>
              {window.description && (
                <p className="text-gray-600">{window.description}</p>
              )}
            </div>

            {/* Key Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                  Cohort Information
                </h5>
                <p className="text-sm text-gray-900">Cohort ID: {window.cohortId}</p>
              </div>

              <div>
                <h5 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                  Submission Stats
                </h5>
                <p className="text-sm text-gray-900">
                  {window.currentSubmissions || 0}
                  {window.maxSubmissions && ` / ${window.maxSubmissions} submissions`}
                  {!window.maxSubmissions && ' submissions'}
                </p>
              </div>
            </div>

            {/* Timeline */}
            <div>
              <h5 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
                Timeline
              </h5>
              <div className="space-y-3">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">Start Date</p>
                    <p className="text-sm text-gray-600">{formatDate(window.startDate)}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className={`w-3 h-3 rounded-full ${isWindowActive() ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">Deadline</p>
                    <p className="text-sm text-gray-600">{formatDate(window.deadline)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h5 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                  Created By
                </h5>
                <p className="text-sm text-gray-900">{window.createdBy}</p>
              </div>

              <div>
                <h5 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                  Created At
                </h5>
                <p className="text-sm text-gray-900">{formatDate(window.createdAt)}</p>
              </div>
            </div>

            {/* Last Updated */}
            <div>
              <h5 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
                Last Updated
              </h5>
              <p className="text-sm text-gray-900">{formatDate(window.updatedAt)}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200 mt-6">
            <Buttons onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Close
            </Buttons>
            <Buttons onClick={onEdit}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Edit Window
            </Buttons>
            <Buttons variant="contained" color="error" onClick={onDelete}
              
            >
              Delete Window
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
