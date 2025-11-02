import React from 'react';
import { ProposalSubmission } from '../../types/proposal';
import ProposalCard from '../../cards/proposal/ProposalCard';

interface ProposalGridProps {
  proposals: ProposalSubmission[];
}

export default function ProposalGrid({ proposals }: ProposalGridProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {proposals.map((proposal) => (
        <ProposalCard key={proposal.id} proposal={proposal} />
      ))}
    </div>
  );
}
