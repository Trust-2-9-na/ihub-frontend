import React from 'react';

interface ProposalDetailCardProps {
  title: string;
  children: React.ReactNode;
}

export default function ProposalDetailCard({ title, children }: ProposalDetailCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">{title}</h2>
      {children}
    </div>
  );
}
