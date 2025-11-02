import React from 'react';
import { Buttons } from '../../../components/buttons/index';
import { ProposalFilters } from '../../../types/proposal';

interface DraftProposalsFiltersProps {
  filters: ProposalFilters;
  onFiltersChange: (key: keyof ProposalFilters, value: string) => void;
  onClearFilters: () => void;
}

export default function DraftProposalsFilters({ 
  filters, 
  onFiltersChange, 
  onClearFilters 
}: DraftProposalsFiltersProps) {
  const handleFilterChange = (key: keyof ProposalFilters, value: string) => {
    onFiltersChange(key, value);
  };

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-4">
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3 shadow-sm">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-800">Filter Proposals</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label htmlFor="search" className="block text-sm font-semibold text-gray-700 mb-2">
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-md">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <span>Search Proposals</span>
            </div>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              id="search"
              value={filters.search || ''}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search by title, department, or subfield..."
              className="w-full pl-10 pr-4 py-4 border border-gray-400 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-gradient-to-br from-white to-slate-50 hover:border-gray-500 focus:transform focus:-translate-y-0.5 focus:shadow-lg"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="windowId" className="block text-sm font-semibold text-gray-700 mb-2">
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-md">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span>Submission Window</span>
            </div>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <input
              type="text"
              id="windowId"
              value={filters.windowId || ''}
              onChange={(e) => handleFilterChange('windowId', e.target.value)}
              placeholder="Filter by submission window..."
              className="w-full pl-10 pr-4 py-4 border border-gray-400 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-gradient-to-br from-white to-slate-50 hover:border-gray-500 focus:transform focus:-translate-y-0.5 focus:shadow-lg"
            />
          </div>
        </div>
      </div>

      {/* Clear Filters */}
      {(filters.search || filters.windowId) && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-600">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Active filters applied</span>
            </div>
            <Buttons 
              onClick={onClearFilters}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200"
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear all filters
            </Buttons>
          </div>
        </div>
      )}
    </div>
  );
}
