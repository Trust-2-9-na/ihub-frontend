import React from "react";
import CohortCard from "./CohortCard";
import CohortCardSkeleton from "./CohortCardSkeleton";
import { Cohort } from "../../types/cohort";

interface CohortListProps {
  cohorts?: Cohort[];
  loading?: boolean;
  onViewDetails?: (cohort: Cohort) => void;
}

export default function CohortList({ cohorts = [], loading = false, onViewDetails }: CohortListProps) {
  console.log('📋 CohortList props:', { cohorts, loading, cohortsLength: cohorts.length });
  
  if (loading) {
    console.log('⏳ Showing loading skeletons');
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <CohortCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  console.log('🎯 Rendering cohorts:', cohorts);
  
  if (cohorts.length === 0) {
    console.log('❌ No cohorts to display');
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No cohorts found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cohorts.map((cohort) => {
        console.log('🎨 Rendering cohort card:', cohort);
        return (
          <CohortCard
            key={cohort.id}
            name={cohort.name}
            members={cohort.currentMembers || 0}
            description={cohort.description}
            startDate={cohort.startDate}
            endDate={cohort.endDate}
            onViewDetails={() => onViewDetails?.(cohort)}
          />
        );
      })}
    </div>
  );
}
