import React from 'react';
import { DataManagementSection, TableSection } from '../common';
import { Cohort } from '../../types/cohort';
import CohortStats from '../Stats/cohort/CohortStats';
import CohortFilters from '../Filter/cohort/CohortFilters';

import { Buttons } from '../../components/buttons/index';
interface SupervisorCohortViewSectionProps {
  cohorts: Cohort[];
  loading: boolean;
  error: string | null;
  stats: {
    total: number;
    active: number;
    pending: number;
    completed: number;
  };
  filters: {
    searchTerm: string;
    statusFilter: string;
    yearFilter: string;
  };
  onFiltersChange: (filters: any) => void;
  onClearFilters: () => void;
  onViewCohort: (cohort: Cohort) => void;
  onRefresh: () => void;
}

export function SupervisorCohortViewSection({
  cohorts,
  loading,
  error,
  stats,
  filters,
  onFiltersChange,
  onClearFilters,
  onViewCohort,
  onRefresh
}: SupervisorCohortViewSectionProps) {
  const columns = [
    {
      key: 'name',
      label: 'Cohort Name',
      sortable: true,
      render: (value: string, cohort: Cohort) => (
        <div className="flex items-center">
          <div className="h-12 w-12 flex-shrink-0">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {cohort.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
          <div className="ml-4">
            <div className="text-sm font-medium text-gray-900">{cohort.name}</div>
            <div className="text-sm text-gray-500">{cohort.description}</div>
          </div>
        </div>
      )
    },
    {
      key: 'year',
      label: 'Year',
      sortable: true,
      render: (value: number) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          {value}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value: string) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'active' 
            ? 'bg-green-100 text-green-800'
            : value === 'pending'
            ? 'bg-yellow-100 text-yellow-800'
            : value === 'completed'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {value}
        </span>
      )
    },
    {
      key: 'studentCount',
      label: 'Students',
      sortable: true,
      render: (value: number) => (
        <div className="text-sm text-gray-900 font-medium">
          {value} students
        </div>
      )
    },
    {
      key: 'startDate',
      label: 'Start Date',
      sortable: true,
      render: (value: string) => (
        <div className="text-sm text-gray-900">
          {new Date(value).toLocaleDateString()}
        </div>
      )
    }
  ];

  const renderStats = () => (
    <CohortStats stats={stats} />
  );

  const renderFilters = () => (
    <CohortFilters 
      filters={filters}
      onFiltersChange={onFiltersChange}
      onClearFilters={onClearFilters}
    />
  );

  const renderTable = () => (
    <TableSection
      data={cohorts}
      columns={columns}
      selectable={false}
      actions={(cohort) => (
        <div className="flex space-x-2">
          <Buttons onClick={(e) => {
              e.stopPropagation();
              onViewCohort(cohort);
            }}
            className="text-blue-600 hover:text-blue-900 text-sm font-medium"
          >
            View Details
          </Buttons>
        </div>
      )}
    />
  );

  return (
    <DataManagementSection
      data={cohorts}
      loading={loading}
      error={error}
      stats={stats}
      filters={filters}
      onFiltersChange={onFiltersChange}
      onClearFilters={onClearFilters}
      onRefresh={onRefresh}
      title="My Cohorts"
      description="View cohorts assigned to you as supervisor"
      searchPlaceholder="Search cohorts..."
      showAddButton={false}
      showExportButton={false}
      showBulkActions={false}
      renderStats={renderStats}
      renderFilters={renderFilters}
      renderTable={renderTable}
    />
  );
}
