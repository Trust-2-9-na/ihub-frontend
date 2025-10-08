import React, { useState } from 'react';
import { DataManagementSection, TableSection } from '../common';
import { Cohort } from '../../types/cohort';

import { Buttons } from '../../components/buttons';
interface CohortManagementSectionProps {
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
  onAddCohort: () => void;
  onEditCohort: (cohort: Cohort) => void;
  onDeleteCohort: (cohort: Cohort) => void;
  onViewCohort: (cohort: Cohort) => void;
  onManageSupervisors: (cohort: Cohort) => void;
  onExportData: () => void;
  onRefresh: () => void;
}

export function CohortManagementSection({
  cohorts,
  loading,
  error,
  stats,
  filters,
  onFiltersChange,
  onClearFilters,
  onAddCohort,
  onEditCohort,
  onDeleteCohort,
  onViewCohort,
  onManageSupervisors,
  onExportData,
  onRefresh
}: CohortManagementSectionProps) {
  const [selectedCohorts, setSelectedCohorts] = useState<Cohort[]>([]);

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

  const renderFilters = () => (
    <div className="bg-white shadow rounded-lg p-4 flex flex-wrap gap-4">
      <input
        type="text"
        placeholder="Search cohorts..."
        className="border rounded px-3 py-2 flex-grow"
        value={filters.searchTerm || ''}
        onChange={(e) => onFiltersChange({ ...filters, searchTerm: e.target.value })}
      />
      <select
        className="border rounded px-3 py-2"
        value={filters.statusFilter || 'all'}
        onChange={(e) => onFiltersChange({ ...filters, statusFilter: e.target.value })}
      >
        <option value="all">All Statuses</option>
        <option value="active">Active</option>
        <option value="pending">Pending</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <select
        className="border rounded px-3 py-2"
        value={filters.yearFilter || 'all'}
        onChange={(e) => onFiltersChange({ ...filters, yearFilter: e.target.value })}
      >
        <option value="all">All Years</option>
        <option value="2024">2024</option>
        <option value="2023">2023</option>
        <option value="2022">2022</option>
      </select>
      <Buttons onClick={onClearFilters} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
        Clear Filters
      </Buttons>
      <Buttons variant="contained" color="add"onClick={onRefresh} >
        Refresh
      </Buttons>
    </div>
  );

  const renderTable = () => (
    <TableSection
      data={cohorts}
      columns={columns}
      selectable={true}
      selectedItems={selectedCohorts}
      onSelectionChange={setSelectedCohorts}
      actions={(cohort) => (
        <div className="flex space-x-2">
          <Buttons onClick={(e) => {
              e.stopPropagation();
              onViewCohort(cohort);
            }}
            className="text-blue-600 hover:text-blue-900 text-sm font-medium"
          >
            View
          </Buttons>
          <Buttons onClick={(e) => {
              e.stopPropagation();
              onEditCohort(cohort);
            }}
            className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
          >
            Edit
          </Buttons>
          <Buttons onClick={(e) => {
              e.stopPropagation();
              onManageSupervisors(cohort);
            }}
            className="text-purple-600 hover:text-purple-900 text-sm font-medium"
          >
            Supervisors
          </Buttons>
          <Buttons onClick={(e) => {
              e.stopPropagation();
              onDeleteCohort(cohort);
            }}
            className="text-red-600 hover:text-red-900 text-sm font-medium"
          >
            Delete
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
      onAdd={onAddCohort}
      onExport={onExportData}
      onRefresh={onRefresh}
      title="Cohort Management"
      description="Manage cohorts, assign supervisors, and track student progress"
      searchPlaceholder="Search cohorts..."
      renderFilters={renderFilters}
      renderTable={renderTable}
    />
  );
}
