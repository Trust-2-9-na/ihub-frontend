import React from 'react';
import { ProposalStats } from '../../sections/Stats/proposal';

interface ProposalStatsProps {
  stats: {
    totalSubmissions: number;
    pendingSubmissions: number;
    approvedSubmissions: number;
    rejectedSubmissions: number;
    draftSubmissions: number;
  };
  loading: boolean;
}

export default function ProposalStatsSection({ stats, loading }: ProposalStatsProps) {
  return <ProposalStats stats={stats} loading={loading} />;
}
