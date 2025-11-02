import React from 'react';
import { CohortInfo } from '../../components/cohort';
import { Cohort } from '../../types/cohort';

interface CohortInfoSectionProps {
  cohort: Cohort;
}

export default function CohortInfoSection({ cohort }: CohortInfoSectionProps) {
  return <CohortInfo cohort={cohort} />;
}
