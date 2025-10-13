import React from 'react';
import CohortMembers from '../../components/student/CohortMembers';

interface CohortMembersSectionProps {
  cohortId: string;
}

export default function CohortMembersSection({ cohortId }: CohortMembersSectionProps) {
  return <CohortMembers cohortId={cohortId} />;
}
