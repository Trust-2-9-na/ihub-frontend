import React from "react";
import CohortCard from "./CohortCard";
import CohortCardSkeleton from "./CohortCardSkeleton";

interface Cohort {
  id: number;
  name: string;
  members: number;
  description: string;
  startDate: string;
  endDate: string;
}

interface CohortListProps {
  cohorts?: Cohort[];
  loading?: boolean;
  onViewDetails?: (cohort: Cohort) => void;
}

export default function CohortList({ cohorts = [], loading = false, onViewDetails }: CohortListProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <CohortCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cohorts.map((cohort) => (
        <CohortCard
          key={cohort.id}
          name={cohort.name}
          members={cohort.members}
          description={cohort.description}
          startDate={cohort.startDate}
          endDate={cohort.endDate}
          onViewDetails={() => onViewDetails?.(cohort)}
        />
      ))}
    </div>
  );
}
