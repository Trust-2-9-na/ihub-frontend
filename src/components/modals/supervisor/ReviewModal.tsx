import React, { useState } from 'react';
import { ProposalReview } from '../../types/proposalReview';
import { SimpleReviewForm, SimpleReviewData } from '../../proposal/reviews';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  proposal: ProposalReview | null;
  onSubmit: (reviewData: SimpleReviewData) => Promise<boolean>;
}

export default function ReviewModal({ 
  isOpen, 
  onClose, 
  proposal, 
  onSubmit 
}: ReviewModalProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen || !proposal) return null;

  const handleSubmit = async (reviewData: SimpleReviewData) => {
    setLoading(true);
    try {
      const success = await onSubmit(reviewData);
      if (success) {
        onClose();
      }
      return success;
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={handleClose}
        ></div>

        {/* Modal */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <SimpleReviewForm
            proposal={proposal}
            onSubmit={handleSubmit}
            onCancel={handleClose}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}
