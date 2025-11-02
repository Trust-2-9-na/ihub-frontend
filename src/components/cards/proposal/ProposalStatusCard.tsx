import React from 'react';
import { ProposalDetail } from '../../types/proposal';
import ProposalStatusBadge from '../../proposal/common/ProposalStatusBadge';

interface ProposalStatusCardProps {
  proposal: ProposalDetail;
}

export default function ProposalStatusCard({ proposal }: ProposalStatusCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Status</h3>
      
      <div className="space-y-4">

        <div className="flex items-center justify-between">
          <span className="text-gray-600">Current Status</span>
          <ProposalStatusBadge status={proposal.status} />
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-600">Submitted</span>
          <span className="text-sm font-medium">
            {proposal.status === "draft" 
              ? "Not submitted"
              : new Date(proposal.submittedDate).toLocaleDateString()
            }
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-600">Last Modified</span>
          <span className="text-sm font-medium">
            {new Date(proposal.lastModified).toLocaleDateString()}
          </span>
        </div>

      </div>
    </div>
  );
}
