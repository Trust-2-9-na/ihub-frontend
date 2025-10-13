import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Edit } from 'lucide-react';
import { ProposalDetail } from '../../types/proposal';
import ProposalStatusBadge from '../../../components/proposal/common/ProposalStatusBadge';
import styles from '../../../styles/pagesStyles/StudentDashboard.module.css';

interface ProposalDetailHeaderProps {
  proposal: ProposalDetail;
}

export default function ProposalDetailHeader({ proposal }: ProposalDetailHeaderProps) {
  return (
    <div className={styles.header}>
      <div className="flex items-center gap-4">
        <Link 
          href="/dashboard/student/proposals"
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className={styles.title}>{proposal.title}</h1>
          <p className={styles.subtitle}>Proposal Details and Status</p>
        </div>
      </div>
      <div className="flex gap-2">
        {proposal.status === "draft" && (
          <Link
            href={`/dashboard/student/application?edit=${proposal.id}`}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors flex items-center"
          >
            <Edit size={16} className="mr-2" />
            Edit Proposal
          </Link>
        )}
        <ProposalStatusBadge status={proposal.status} size="lg" showIcon={true} />
      </div>
    </div>
  );
}
