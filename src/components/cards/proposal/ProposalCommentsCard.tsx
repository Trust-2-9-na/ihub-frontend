import React from 'react';
import { CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { ProposalDetail } from '../../types/proposal';

interface ProposalCommentsCardProps {
  proposal: ProposalDetail;
}

export default function ProposalCommentsCard({ proposal }: ProposalCommentsCardProps) {
  const getCommentIcon = (type: string) => {
    switch (type) {
      case "approval":
        return <CheckCircle size={16} className="text-green-600" />;
      case "rejection":
        return <XCircle size={16} className="text-red-600" />;
      default:
        return <MessageSquare size={16} className="text-blue-600" />;
    }
  };

  if (!proposal.comments || proposal.comments.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Comments & Feedback</h3>
      <div className="space-y-4">
        {proposal.comments.map((comment) => (
          <div key={comment.id} className="border-l-4 border-gray-200 pl-4">
            <div className="flex items-center mb-2">
              {getCommentIcon(comment.type)}
              <span className="ml-2 font-medium text-gray-900">{comment.author}</span>
              <span className="ml-auto text-sm text-gray-500">{new Date(comment.date).toLocaleDateString()}</span>
            </div>
            <p className="text-gray-700 text-sm">{comment.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
