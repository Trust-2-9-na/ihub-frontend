import React from "react";
import CohortGrid from "./CohortGrid";
import { Cohort } from "../../types/cohort";

interface CohortListProps {
  cohorts?: Cohort[];
  loading?: boolean;
  onViewDetails?: (cohort: Cohort) => void;
  onEdit?: (cohort: Cohort) => void;
  onDelete?: (cohort: Cohort) => void;
  columns?: 1 | 2 | 3 | 4;
  className?: string;
}

export default function CohortList({ 
  cohorts = [], 
  loading = false, 
  onViewDetails,
  onEdit,
  onDelete,
  columns = 3,
  className = ''
}: CohortListProps) {
  console.log('📋 CohortList props:', { cohorts, loading, cohortsLength: cohorts.length });
  
  // Transform cohorts to match the new interface
  const transformedCohorts = cohorts.map((cohort): any => ({
    id: cohort.id,
    name: cohort.name,
    members: cohort.currentMembers || 0,
    maxMembers: cohort.maxMembers,
    description: cohort.description,
    startDate: cohort.startDate,
    endDate: cohort.endDate,
    status: cohort.status || 'active',
    department: cohort.department
  }));

  return (
    <CohortGrid
      cohorts={transformedCohorts}
      loading={loading}
      onViewDetails={onViewDetails}
      onEdit={onEdit}
      onDelete={onDelete}
      columns={columns}
      className={className}
    />
  );
}
