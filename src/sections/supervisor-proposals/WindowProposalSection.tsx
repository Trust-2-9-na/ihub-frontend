import React, { useState } from 'react';
import { WindowWithProposals, ReviewDecision } from '../../types/proposalReview';
import ProposalReviewCard from './ProposalReviewCard';

interface WindowProposalSectionProps {
  window: WindowWithProposals;
  onReview: (proposalId: string, decision: ReviewDecision) => Promise<boolean>;
  loading?: boolean;
}

export default function WindowProposalSection({ 
  window, 
  onReview, 
  loading = false 
}: WindowProposalSectionProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    const colors = {
      active: 'text-green-600 bg-green-100',
      upcoming: 'text-blue-600 bg-blue-100',
      expired: 'text-gray-600 bg-gray-100',
    };
    return colors[status as keyof typeof colors] || colors.expired;
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      active: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      upcoming: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      expired: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
    };
    return icons[status as keyof typeof icons] || icons.expired;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Window Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{window.windowTitle}</h3>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(window.status)}`}>
                {getStatusIcon(window.status)}
                <span className="ml-1">{window.status.charAt(0).toUpperCase() + window.status.slice(1)}</span>
              </span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 01-2-2v12a2 2 0 002 2z" />
                </svg>
                <span>Start: {formatDate(window.startDate)}</span>
              </div>
              <div className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Deadline: {formatDate(window.deadline)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Stats */}
            <div className="flex items-center space-x-3 text-sm">
              <div className="text-center">
                <div className="font-semibold text-gray-900">{window.stats.total}</div>
                <div className="text-gray-500">Total</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-yellow-600">{window.stats.pending}</div>
                <div className="text-gray-500">Pending</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-green-600">{window.stats.approved}</div>
                <div className="text-gray-500">Approved</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-red-600">{window.stats.rejected}</div>
                <div className="text-gray-500">Rejected</div>
              </div>
            </div>
            
            {/* Expand/Collapse Button */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg
                className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Proposals List */}
      {isExpanded && (
        <div className="p-6">
          {window.proposals.length === 0 ? (
            <div className="text-center py-8">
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
              <h3 className="mt-2 text-sm font-medium text-gray-900">No proposals submitted</h3>
              <p className="mt-1 text-sm text-gray-500">
                No students have submitted proposals for this window yet.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {window.proposals.map((proposal) => (
                <ProposalReviewCard
                  key={proposal.proposalId}
                  proposal={proposal}
                  onReview={onReview}
                  loading={loading}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
