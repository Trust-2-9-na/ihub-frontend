import React from 'react';
import Link from 'next/link';
import { Eye, User, Building, Calendar } from 'lucide-react';
import { ProposalSubmission } from '../../types/proposal';
import ProposalStatusBadge from '../../proposal/common/ProposalStatusBadge';
import { Buttons } from '../../buttons';

interface ProposalCardProps {
  proposal: ProposalSubmission;
}

export default function ProposalCard({ proposal }: ProposalCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
            {proposal.title}
          </h3>
          <p className="text-sm text-gray-600 line-clamp-3">
            {proposal.abstract}
          </p>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center justify-between mb-4">
        <ProposalStatusBadge status={proposal.status} />
      </div>

      {/* Details */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <User size={14} className="mr-2" />
          <span>{proposal.reviewedBy || 'Not assigned'}</span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Building size={14} className="mr-2" />
          <span>{proposal.subfield}</span>
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Calendar size={14} className="mr-2" />
          <span>
            {proposal.status === "draft" 
              ? `Modified: ${new Date(proposal.updatedAt).toLocaleDateString()}`
              : `Submitted: ${new Date(proposal.submittedAt).toLocaleDateString()}`
            }
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Link href={`/dashboard/student/proposals/${proposal.id}`} className="flex-1">
          <Buttons
            variant="contained"
            color="primary"
            size="small"
            fullWidth
          >
            <Eye size={14} className="mr-1" />
            View Details
          </Buttons>
        </Link>
        {proposal.status === "draft" && (
          <Link href={`/dashboard/student/application?edit=${proposal.id}`}>
            <Buttons
              variant="contained"
              color="default"
              size="small"
            >
              Edit
            </Buttons>
          </Link>
        )}
      </div>
    </div>
  );
}
