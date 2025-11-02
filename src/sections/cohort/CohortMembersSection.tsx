import React from 'react';
import { CohortMembers } from '../../components/cohort';

interface CohortMembersSectionProps {
  cohortId: string;
}

export default function CohortMembersSection({ cohortId }: CohortMembersSectionProps) {
  return <CohortMembers cohortId={cohortId} />;
}
