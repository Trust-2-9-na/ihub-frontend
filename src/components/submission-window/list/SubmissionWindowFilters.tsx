import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface SubmissionWindowFiltersProps {
  statusFilter: 'all' | 'active' | 'upcoming' | 'closed';
  onStatusFilterChange: (filter: 'all' | 'active' | 'upcoming' | 'closed') => void;
  statusCounts: {
    all: number;
    active: number;
    upcoming: number;
    closed: number;
  };
}

export function SubmissionWindowFilters({
  statusFilter,
  onStatusFilterChange,
  statusCounts
}: SubmissionWindowFiltersProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const filterOptions = [
    { value: 'all', label: 'All Windows', count: statusCounts.all },
    { value: 'active', label: 'Active', count: statusCounts.active },
    { value: 'upcoming', label: 'Upcoming', count: statusCounts.upcoming },
    { value: 'closed', label: 'Closed', count: statusCounts.closed }
  ];

  const selectedOption = filterOptions.find(option => option.value === statusFilter);

  return (
    <div className="relative">
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <span className="text-sm font-medium text-gray-700">
          {selectedOption?.label} ({selectedOption?.count})
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
      </button>

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          <div className="py-1">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onStatusFilterChange(option.value as 'all' | 'active' | 'upcoming' | 'closed');
                  setIsDropdownOpen(false);
                }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                  statusFilter === option.value ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{option.label}</span>
                  <span className="text-xs text-gray-500">({option.count})</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
