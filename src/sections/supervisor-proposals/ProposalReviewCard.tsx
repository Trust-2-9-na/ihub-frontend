import React, { useState } from 'react';
import { ProposalReview, ReviewDecision } from '../../../types/proposalReview';

interface ProposalReviewCardProps {
  proposal: ProposalReview;
  onReview: (proposalId: string, decision: ReviewDecision) => Promise<boolean>;
  loading?: boolean;
}

export default function ProposalReviewCard({ 
  proposal, 
  onReview, 
  loading = false 
}: ProposalReviewCardProps) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewDecision, setReviewDecision] = useState<'approved' | 'rejected'>('approved');
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
    };

    const statusIcons = {
      pending: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      approved: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ),
      rejected: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${statusClasses[status as keyof typeof statusClasses]}`}>
        {statusIcons[status as keyof typeof statusIcons]}
        <span className="ml-1">{status.charAt(0).toUpperCase() + status.slice(1)}</span>
      </span>
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;

    setIsSubmitting(true);
    const decision: ReviewDecision = {
      proposalId: proposal.proposalId,
      decision: reviewDecision,
      feedback: feedback.trim(),
      reviewerId: 'current-user-id', // This should come from auth context
    };

    const success = await onReview(proposal.proposalId, decision);
    if (success) {
      setShowReviewForm(false);
      setFeedback('');
    }
    setIsSubmitting(false);
  };

  const canReview = proposal.status === 'pending';

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{proposal.title}</h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{proposal.description}</p>
          
          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>{proposal.studentName}</span>
            </div>
            <div className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 01-2-2v12a2 2 0 002 2z" />
              </svg>
              <span>Submitted: {formatDate(proposal.submittedAt)}</span>
            </div>
          </div>
        </div>
        <div className="ml-4">
          {getStatusBadge(proposal.status)}
        </div>
      </div>

      {/* Proposal Details */}
      <div className="space-y-4 mb-4">
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-1">Subfield</h4>
          <p className="text-sm text-gray-600">{proposal.subfield}</p>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-1">Abstract</h4>
          <p className="text-sm text-gray-600 line-clamp-4">{proposal.abstract}</p>
        </div>
      </div>

      {/* Files */}
      {proposal.files && proposal.files.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center text-sm text-gray-600 mb-2">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Attachments ({proposal.files.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {proposal.files.map((file, index) => (
              <a
                key={index}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded hover:bg-gray-200 transition-colors"
              >
                <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                {file.name}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Review Information */}
      {proposal.status !== 'pending' && proposal.reviewedAt && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between text-sm mb-2">
            <div className="flex items-center text-gray-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Reviewed: {formatDate(proposal.reviewedAt)}</span>
              {proposal.reviewerName && (
                <span className="ml-2">by {proposal.reviewerName}</span>
              )}
            </div>
          </div>
          {proposal.feedback && (
            <div className="text-sm text-gray-700">
              <strong>Feedback:</strong> {proposal.feedback}
            </div>
          )}
        </div>
      )}

      {/* Review Form */}
      {showReviewForm && (
        <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="text-sm font-medium text-blue-900 mb-3">Review Proposal</h4>
          <form onSubmit={handleReviewSubmit}>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">Decision</label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="approved"
                    checked={reviewDecision === 'approved'}
                    onChange={(e) => setReviewDecision(e.target.value as 'approved' | 'rejected')}
                    className="mr-2"
                  />
                  <span className="text-sm text-green-700">Approve</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="rejected"
                    checked={reviewDecision === 'rejected'}
                    onChange={(e) => setReviewDecision(e.target.value as 'approved' | 'rejected')}
                    className="mr-2"
                  />
                  <span className="text-sm text-red-700">Reject</span>
                </label>
              </div>
            </div>
            <div className="mb-3">
              <label htmlFor="feedback" className="block text-sm font-medium text-gray-700 mb-1">
                Feedback *
              </label>
              <textarea
                id="feedback"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Provide feedback for the student..."
                required
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !feedback.trim()}
                className={`px-4 py-2 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  reviewDecision === 'approved'
                    ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                    : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                } ${isSubmitting || !feedback.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isSubmitting ? 'Submitting...' : `${reviewDecision === 'approved' ? 'Approve' : 'Reject'} Proposal`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          <span>Student: {proposal.studentEmail}</span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowReviewForm(!showReviewForm)}
            disabled={!canReview || loading}
            className={`inline-flex items-center px-3 py-1.5 border border-transparent rounded-md text-sm font-medium text-white ${
              canReview
                ? 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {proposal.status === 'pending' ? 'Review' : 'View Review'}
          </button>
        </div>
      </div>
    </div>
  );
}
