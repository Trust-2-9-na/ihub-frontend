import React, { useState } from 'react';
import { WindowWithProposals, ReviewDecision } from '../../types/proposalReview';
import ProposalReviewCard from '../../cards/proposal-review/ProposalReviewCard';

import { Buttons } from '../../buttons/index';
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
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300">
      {/* Window Header */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-5 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-4 mb-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-sm font-bold text-white">
                  {window.windowTitle.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{window.windowTitle}</h3>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(window.status)}`}>
                  {getStatusIcon(window.status)}
                  <span className="ml-1.5">{window.status.charAt(0).toUpperCase() + window.status.slice(1)}</span>
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center">
                <div className="w-5 h-5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mr-2">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 01-2-2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="font-medium">Start: {formatDate(window.startDate)}</span>
              </div>
              <div className="flex items-center">
                <div className="w-5 h-5 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-2">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="font-medium">Deadline: {formatDate(window.deadline)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            {/* Stats */}
            <div className="flex items-center space-x-4">
              <div className="text-center p-3 bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="text-xl font-bold text-gray-900">{window.stats.total}</div>
                <div className="text-xs text-gray-500 font-medium">Total</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl shadow-sm border border-yellow-200">
                <div className="text-xl font-bold text-yellow-600">{window.stats.pending}</div>
                <div className="text-xs text-yellow-700 font-medium">Pending</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl shadow-sm border border-green-200">
                <div className="text-xl font-bold text-green-600">{window.stats.approved}</div>
                <div className="text-xs text-green-700 font-medium">Approved</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl shadow-sm border border-red-200">
                <div className="text-xl font-bold text-red-600">{window.stats.rejected}</div>
                <div className="text-xs text-red-700 font-medium">Rejected</div>
              </div>
            </div>
            
            {/* Expand/Collapse Button */}
            <Buttons onClick={() => setIsExpanded(!isExpanded)}
              className="p-3 text-gray-400 hover:text-gray-600 hover:bg-white rounded-xl transition-all duration-200"
            >
              <svg
                className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Buttons>
          </div>
        </div>
      </div>

      {/* Proposals List */}
      {isExpanded && (
        <div className="p-6">
          {window.proposals.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="h-8 w-8 text-gray-400"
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
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No proposals submitted</h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                No students have submitted proposals for this window yet. Check back later for new submissions.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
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
