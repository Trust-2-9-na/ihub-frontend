import React from 'react';
import { Buttons } from '../../../components/buttons/index';
type ProposalFilter = 'all' | 'pending' | 'approved' | 'rejected' | 'draft';

interface ProposalFilterProps {
  currentFilter: ProposalFilter;
  onFilterChange: (filter: ProposalFilter) => void;
  statusCounts: Record<ProposalFilter, number>;
}

export default function ProposalFilter({ 
  currentFilter, 
  onFilterChange, 
  statusCounts 
}: ProposalFilterProps) {
  const filters: { key: ProposalFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'draft', label: 'Draft' },
  ];

  return (
    <div className="mb-6">
      <div className="bg-white shadow-xl rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900">Filter Proposals</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {filters.map(({ key, label }) => (
              <Buttons key={key}
                onClick={() => onFilterChange(key)}
                className={`px-4 py-2.5 rounded-xl border transition-all duration-200 font-semibold text-sm ${
                  currentFilter === key
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-600 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400 hover:shadow-md"
                }`}
              >
                <span className="flex items-center space-x-2">
                  <span>{label}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    currentFilter === key
                      ? "bg-white/20 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}>
                    {statusCounts[key]}
                  </span>
                </span>
              </Buttons>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
