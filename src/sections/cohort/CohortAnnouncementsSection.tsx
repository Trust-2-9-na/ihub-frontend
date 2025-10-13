import React from 'react';
import CohortAnnouncements from '../../components/student/CohortAnnouncements';

interface CohortAnnouncementsSectionProps {
  cohortId: string;
}

export default function CohortAnnouncementsSection({ cohortId }: CohortAnnouncementsSectionProps) {
  return <CohortAnnouncements cohortId={cohortId} />;
}
