import React from 'react';
import { CohortAnnouncements } from '../../components/cohort';

interface CohortAnnouncementsSectionProps {
  cohortId: string;
}

export default function CohortAnnouncementsSection({ cohortId }: CohortAnnouncementsSectionProps) {
  return <CohortAnnouncements cohortId={cohortId} />;
}
