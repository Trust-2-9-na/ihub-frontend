import React from 'react';
import { User, Building } from 'lucide-react';
import { ProposalDetail } from '../../types/proposal';

interface ProposalInfoCardProps {
  proposal: ProposalDetail;
}

export default function ProposalInfoCard({ proposal }: ProposalInfoCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Details</h3>
      <div className="space-y-4">
        <div className="flex items-center">
          <User size={16} className="text-gray-500 mr-3" />
          <div>
            <div className="text-sm text-gray-500">Supervisor</div>
            <div className="font-medium">{proposal.supervisor}</div>
          </div>
        </div>
        <div className="flex items-center">
          <Building size={16} className="text-gray-500 mr-3" />
          <div>
            <div className="text-sm text-gray-500">Department</div>
            <div className="font-medium">{proposal.department}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
