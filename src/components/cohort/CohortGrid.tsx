import React from 'react';
import CohortCard from '../cards/cohort/CohortCard';
import CohortCardSkeleton from '../cards/cohort/CohortCardSkeleton';

interface Cohort {
  id: string;
  name: string;
  members: number;
  maxMembers?: number;
  description: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'upcoming' | 'completed';
  department?: string;
}

interface CohortGridProps {
  cohorts: Cohort[];
  loading?: boolean;
  onViewDetails?: (cohort: Cohort) => void;
  onEdit?: (cohort: Cohort) => void;
  onDelete?: (cohort: Cohort) => void;
  className?: string;
  columns?: 1 | 2 | 3 | 4;
}

export default function CohortGrid({
  cohorts,
  loading = false,
  onViewDetails,
  onEdit,
  onDelete,
  className = '',
  columns = 3
}: CohortGridProps) {
  const getGridClasses = () => {
    const gridMap = {
      1: 'grid-cols-1',
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
    };
    return gridMap[columns] || gridMap[3];
  };

  if (loading) {
    return (
      <div className={`grid ${getGridClasses()} gap-4 ${className}`}>
        {[...Array(6)].map((_, index) => (
          <CohortCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (cohorts.length === 0) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <div className="w-20 h-20 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h3 className="text-section-title mb-2">No cohorts found</h3>
        <p className="text-body mb-6">
          Get started by creating your first cohort to organize and manage groups of students.
        </p>
        <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
          <svg className="w-4 h-4 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span className="text-info">Create your first cohort</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`grid ${getGridClasses()} gap-4 ${className}`}>
      {cohorts.map((cohort) => (
        <CohortCard
          key={cohort.id}
          name={cohort.name}
          members={cohort.members}
          maxMembers={cohort.maxMembers}
          description={cohort.description}
          startDate={cohort.startDate}
          endDate={cohort.endDate}
          status={cohort.status}
          department={cohort.department}
          onViewDetails={onViewDetails ? () => onViewDetails(cohort) : undefined}
          onEdit={onEdit ? () => onEdit(cohort) : undefined}
          onDelete={onDelete ? () => onDelete(cohort) : undefined}
        />
      ))}
    </div>
  );
}
