import React from 'react';
import { StudentCohortProgress } from '../../components/cohort';

interface CohortProgressSectionProps {
  cohortId: string;
}

export default function CohortProgressSection({ cohortId }: CohortProgressSectionProps) {
  return <StudentCohortProgress cohortId={cohortId} />;
}
