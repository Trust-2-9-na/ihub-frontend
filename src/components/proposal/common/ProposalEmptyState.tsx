import React from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { ProposalFilter } from '../../types/proposal';
import styles from '../../../styles/pagesStyles/StudentDashboard.module.css';

interface ProposalEmptyStateProps {
  filter: ProposalFilter;
}

export default function ProposalEmptyState({ filter }: ProposalEmptyStateProps) {
  const getEmptyMessage = () => {
    if (filter === "all") {
      return "You haven't submitted any proposals yet.";
    }
    return `You don't have any ${filter} proposals.`;
  };

  return (
    <div className="text-center py-12">
      <FileText size={48} className="mx-auto text-gray-400 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        No proposals found
      </h3>
      <p className="text-gray-600 mb-6">
        {getEmptyMessage()}
      </p>
      <Link href="/dashboard/student/application" className={styles.primaryButton}>
        <FileText size={20} />
        Create Your First Proposal
      </Link>
    </div>
  );
}
