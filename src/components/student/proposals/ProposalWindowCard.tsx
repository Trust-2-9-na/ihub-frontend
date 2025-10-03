import React from 'react';
import { ProposalWindow } from '../../../types/window';

interface ProposalWindowCardProps {
  window: ProposalWindow;
  onSubmitProposal: (window: ProposalWindow) => void;
}

export default function ProposalWindowCard({ window, onSubmitProposal }: ProposalWindowCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      active: 'bg-green-100 text-green-800 border-green-200',
      upcoming: 'bg-blue-100 text-blue-800 border-blue-200',
      expired: 'bg-red-100 text-red-800 border-red-200',
      inactive: 'bg-gray-100 text-gray-800 border-gray-200',
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${statusClasses[status as keyof typeof statusClasses] || statusClasses.inactive}`}>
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

  const canSubmit = isWindowActive();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{window.title}</h3>
          {window.description && (
            <p className="text-gray-600 text-sm mb-3">{window.description}</p>
          )}
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Starts: {formatDate(window.startDate)}</span>
            </div>
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Deadline: {formatDate(window.deadline)}</span>
            </div>
          </div>
        </div>
        <div className="ml-4">
          {getStatusBadge(window.status)}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          <span>Created by: {window.createdBy}</span>
        </div>
        <div className="flex items-center space-x-3">
          {canSubmit ? (
            <button
              onClick={() => onSubmitProposal(window)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Submit Proposal
            </button>
          ) : (
            <div className="text-sm text-gray-500">
              {window.status === 'upcoming' ? 'Not yet open' : 'Submission closed'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
