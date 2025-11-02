import React, { useState } from 'react';
import { X, FileText, User, Calendar, Clock } from 'lucide-react';
import { ProposalReview, ReviewDecision } from '../../../types/proposalReview';
import { SimpleReviewForm, AdvancedReviewForm } from '../../proposal/reviews';

import { Buttons } from '../../buttons/index';
interface ReviewFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  proposal: ProposalReview;
  onSubmit: (proposalId: string, decision: ReviewDecision) => Promise<boolean>;
  mode: 'simple' | 'advanced';
}

export default function ReviewFormModal({ 
  isOpen, 
  onClose, 
  proposal, 
  onSubmit, 
  mode 
}: ReviewFormModalProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen || !proposal) return null;

  const handleSubmit = async (reviewData: any) => {
    setLoading(true);
    try {
      const decision: ReviewDecision = {
        proposalId: proposal.id,
        decision: reviewData.decision,
        feedback: reviewData.feedback || reviewData.generalComments || '',
        reviewerId: 'current-user' // This should come from auth context
      };
      
      const success = await onSubmit(proposal.id, decision);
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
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
        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Review Proposal</h3>
                  <p className="text-sm text-gray-600">Provide detailed feedback and evaluation</p>
                </div>
              </div>
              <Buttons onClick={handleClose}
                disabled={loading}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-6 h-6" />
              </Buttons>
            </div>
          </div>

          {/* Proposal Info */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Proposal Details */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-3">{proposal.title}</h4>
                <p className="text-sm text-gray-700 mb-4 line-clamp-3">{proposal.abstract}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {proposal.subfield}
                  </span>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(proposal.status)}`}>
                    {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                  </span>
                </div>
              </div>

              {/* Student Info */}
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg shadow-lg">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{proposal.studentName}</p>
                    <p className="text-xs text-gray-600">{proposal.studentEmail}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg shadow-lg">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Submission Window</p>
                    <p className="text-xs text-gray-600">{proposal.windowTitle}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg shadow-lg">
                    <Clock className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Submitted</p>
                    <p className="text-xs text-gray-600">{formatDate(proposal.submittedAt)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Review Form */}
          <div className="px-6 py-6">
            {mode === 'simple' ? (
              <SimpleReviewForm
                proposal={proposal}
                onSubmit={handleSubmit}
                onCancel={handleClose}
                loading={loading}
              />
            ) : (
              <AdvancedReviewForm
                proposal={proposal}
                onSubmit={handleSubmit}
                onCancel={handleClose}
                loading={loading}
              />
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                {mode === 'simple' ? 'Simple review mode' : 'Advanced review mode'} • 
                Review will be saved and sent to student
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-gray-500">Auto-save enabled</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
