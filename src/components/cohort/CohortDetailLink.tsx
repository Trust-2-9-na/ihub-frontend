import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

interface CohortDetailLinkProps {
  cohortId: string;
  children: React.ReactNode;
  className?: string;
}

export default function CohortDetailLink({ cohortId, children, className = '' }: CohortDetailLinkProps) {
  return (
    <Link href={`/dashboard/student/cohort/${cohortId}`} className={className}>
      {children}
    </Link>
  );
}

// Hook for programmatic navigation
export function useCohortNavigation() {
  const router = useRouter();

  const navigateToCohort = (cohortId: string) => {
    if (typeof window !== 'undefined') {
      window.location.href = `/dashboard/student/cohort/${cohortId}`;
    }
  };

  return { navigateToCohort };
}
