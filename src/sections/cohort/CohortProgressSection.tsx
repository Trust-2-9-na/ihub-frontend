import React from 'react';
import CohortProgress from '../../components/student/CohortProgress';

interface CohortProgressSectionProps {
  cohortId: string;
}

export default function CohortProgressSection({ cohortId }: CohortProgressSectionProps) {
  return <CohortProgress cohortId={cohortId} />;
}
