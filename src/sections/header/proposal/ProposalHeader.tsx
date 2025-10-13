import React from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import styles from '../../../styles/pagesStyles/StudentDashboard.module.css';

interface ProposalHeaderProps {
  title: string;
  subtitle: string;
  showNewButton?: boolean;
}

export default function ProposalHeader({ 
  title, 
  subtitle, 
  showNewButton = true 
}: ProposalHeaderProps) {
  return (
    <div className={styles.header}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
      {showNewButton && (
        <div className={styles.headerActions}>
          <Link href="/dashboard/student/application" className={styles.primaryButton}>
            <FileText size={20} />
            New Proposal
          </Link>
        </div>
      )}
    </div>
  );
}
