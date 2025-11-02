import React from 'react';

import { Buttons } from '../../../components/buttons/index';
interface ReportFilters {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'all';
  cohortFilter: string;
  mentorFilter: string;
  reportType: 'overview' | 'cohorts' | 'students' | 'projects' | 'mentors';
}

interface ReportFiltersProps {
  filters: ReportFilters;
  onFiltersChange: (filters: ReportFilters) => void;
  userRole?: string;
}

export default function ReportFilters({ 
  filters, 
  onFiltersChange, 
  userRole 
}: ReportFiltersProps) {
  const handleInputChange = (field: keyof ReportFilters, value: string) => {
    onFiltersChange({
      ...filters,
      [field]: value
    });
  };

  const reportTypes = [
    { value: 'overview', label: 'Overview', icon: '📊' },
    { value: 'cohorts', label: 'Cohorts', icon: '👥' },
    { value: 'students', label: 'Students', icon: '🎓' },
    { value: 'projects', label: 'Projects', icon: '📋' },
    { value: 'mentors', label: 'Mentors', icon: '👨‍🏫' }
  ];

  // Filter report types based on user role
  const availableReportTypes = userRole === 'admin' 
    ? reportTypes 
    : reportTypes.filter(type => type.value !== 'mentors');

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Report Type Tabs */}
        <div className="flex flex-wrap gap-2">
          {availableReportTypes.map((type) => (
            <Buttons 
              key={type.value}
              onClick={() => handleInputChange('reportType', type.value)}
              variant={filters.reportType === type.value ? "contained" : "outlined"}
              color={filters.reportType === type.value ? "primary" : "primary"}
              size="medium"
            >
              <span className="mr-2">{type.icon}</span>
              {type.label}
            </Buttons>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          {/* Date Range */}
          <div className="sm:w-48">
            <label htmlFor="dateRange" className="sr-only">
              Date range
            </label>
            <select
              id="dateRange"
              value={filters.dateRange}
              onChange={(e) => handleInputChange('dateRange', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
              <option value="all">All time</option>
            </select>
          </div>

          {/* Cohort Filter */}
          <div className="sm:w-48">
            <label htmlFor="cohortFilter" className="sr-only">
              Filter by cohort
            </label>
            <select
              id="cohortFilter"
              value={filters.cohortFilter}
              onChange={(e) => handleInputChange('cohortFilter', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="all">All Cohorts</option>
              <option value="cohort-1">Computer Science 2024</option>
              <option value="cohort-2">Data Science 2024</option>
              <option value="cohort-3">Engineering 2024</option>
            </select>
          </div>

          {/* Mentor Filter */}
          {userRole === 'admin' && (
            <div className="sm:w-48">
              <label htmlFor="mentorFilter" className="sr-only">
                Filter by mentor
              </label>
              <select
                id="mentorFilter"
                value={filters.mentorFilter}
                onChange={(e) => handleInputChange('mentorFilter', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="all">All Mentors</option>
                <option value="mentor-1">Dr. Sarah Chen</option>
                <option value="mentor-2">Prof. Michael Rodriguez</option>
                <option value="mentor-3">Dr. Emily Johnson</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Active Filters Display */}
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="text-sm text-gray-500">Active filters:</span>
        {filters.dateRange !== '30d' && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {filters.dateRange === '7d' ? 'Last 7 days' :
             filters.dateRange === '90d' ? 'Last 90 days' :
             filters.dateRange === '1y' ? 'Last year' : 'All time'}
          </span>
        )}
        {filters.cohortFilter !== 'all' && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Cohort: {filters.cohortFilter}
          </span>
        )}
        {filters.mentorFilter !== 'all' && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            Mentor: {filters.mentorFilter}
          </span>
        )}
      </div>
    </div>
  );
}
