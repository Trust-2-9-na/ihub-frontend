import React from 'react';
import { FileText, Download } from 'lucide-react';
import { ProposalDetail } from '../../types/proposal';

import { Buttons } from '../../buttons/index';
interface ProposalFilesCardProps {
  proposal: ProposalDetail;
}

export default function ProposalFilesCard({ proposal }: ProposalFilesCardProps) {
  if (!proposal.files || proposal.files.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Attached Files</h2>
      <div className="space-y-3">
        {proposal.files.map((file, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <FileText size={16} className="text-gray-500 mr-3" />
              <div>
                <div className="font-medium text-gray-900">{file.name}</div>
                <div className="text-sm text-gray-500">{file.size} • {file.type}</div>
              </div>
            </div>
            <Buttons variant="text" color="add">
              <Download size={16} className="mr-1" />
              Download
            </Buttons>
          </div>
        ))}
      </div>
    </div>
  );
}
