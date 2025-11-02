import React, { useState } from 'react';
import { ProposalReview, ReviewDecision } from '../../types/proposalReview';
import ReviewModal from '../../modals/supervisor/ReviewModal';
import { SimpleReviewData } from '../../components/supervisor/SimpleReviewForm';

import { Buttons } from '../../buttons/index';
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
  const [showReviewModal, setShowReviewModal] = useState(false);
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

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${statusClasses[status as keyof typeof statusClasses]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const handleReviewSubmit = async (reviewData: SimpleReviewData) => {
    setIsSubmitting(true);
    
    // Convert decision format
    const decisionValue = reviewData.decision === 'approve' ? 'approved' : 
                         reviewData.decision === 'reject' ? 'rejected' : 'approved';
    
    const decision: ReviewDecision = {
      proposalId: proposal.proposalId,
      decision: decisionValue,
      feedback: reviewData.feedback,
      reviewerId: 'current-user-id', // This should come from auth context
    };

    try {
      const success = await onReview(proposal.proposalId, decision);
      return success;
    } catch (error) {
      console.error('Error submitting review:', error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const canReview = proposal.status === 'pending';

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{proposal.title}</h3>
          <p className="text-sm text-gray-600 mb-2">by {proposal.studentName}</p>
          <p className="text-sm text-gray-500">Submitted: {formatDate(proposal.submittedAt)}</p>
        </div>
        <div className="ml-4">
          {getStatusBadge(proposal.status)}
        </div>
      </div>

      {/* Proposal Details */}
      <div className="mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-1">Subfield</h4>
            <p className="text-sm text-gray-900">{proposal.subfield}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-1">Student Email</h4>
            <p className="text-sm text-gray-900">{proposal.studentEmail}</p>
          </div>
        </div>
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Abstract</h4>
          <p className="text-sm text-gray-600 line-clamp-3">{proposal.abstract}</p>
        </div>
      </div>

      {/* Files */}
      {proposal.files && proposal.files.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Attachments ({proposal.files.length})</h4>
          <div className="flex flex-wrap gap-2">
            {proposal.files.map((file: any, index: number) => (
              <a
                key={index}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200 transition-colors"
              >
                {file.name}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Review Information */}
      {proposal.status !== 'pending' && proposal.reviewedAt && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-sm text-gray-600 mb-2">
            <span className="font-medium">Reviewed: {formatDate(proposal.reviewedAt)}</span>
            {proposal.reviewerName && (
              <span className="ml-2">by {proposal.reviewerName}</span>
            )}
          </div>
          {proposal.feedback && (
            <div className="text-sm text-gray-700">
              <strong>Feedback:</strong> {proposal.feedback}
            </div>
          )}
        </div>
      )}


      {/* Actions */}
      <div className="flex items-center justify-end pt-4 border-t border-gray-200">
        <Buttons onClick={() => setShowReviewModal(true)}
          disabled={!canReview || loading}
          className={`inline-flex items-center px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white ${
            canReview
              ? 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
              : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          {proposal.status === 'pending' ? 'Review' : 'View Review'}
        </Buttons>
      </div>

      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        proposal={proposal}
        onSubmit={handleReviewSubmit}
      />
    </div>
  );
}
