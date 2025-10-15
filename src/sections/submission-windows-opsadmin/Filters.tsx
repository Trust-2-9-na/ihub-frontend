import React from 'react';
import { X, Trash2 } from 'lucide-react';
import { Buttons } from '../../components/buttons/index';

interface WindowFilters {
  searchTerm?: string;
  status?: 'active' | 'inactive' | 'draft' | 'completed' | 'all';
  cohortId?: string;
}

interface FiltersProps {
  filters: WindowFilters;
  setFilters: (filters: WindowFilters) => void;
  selectedWindows: string[];
  onBulkDelete: () => void;
  onBulkArchive: () => void;
  loading: boolean;
}

export default function Filters({
  filters,
  setFilters,
  selectedWindows,
  onBulkDelete,
  onBulkArchive,
  loading
}: FiltersProps) {
  const hasActiveFilters = filters.searchTerm || filters.status !== 'all';

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3 shadow-sm">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-800">Filter Submission Windows</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative">
          <label htmlFor="search" className="block text-sm font-semibold text-gray-700 mb-2">
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-md">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <span>Search Windows</span>
            </div>
          </label>
          <div className="relative">
            <input
              type="text"
              id="search"
              placeholder="Search by title, description, cohort..."
              className="w-full pl-10 pr-4 py-4 border border-gray-400 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-gradient-to-br from-white to-slate-50 hover:border-gray-500 focus:transform focus:-translate-y-0.5 focus:shadow-lg"
              value={filters.searchTerm || ''}
              onChange={(e) => setFilters({ ...filters, searchTerm: e.target.value })}
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="relative">
          <label htmlFor="status" className="block text-sm font-semibold text-gray-700 mb-2">
            <div className="flex items-center space-x-2">
              <div className="p-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-md">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span>Window Status</span>
            </div>
          </label>
          <div className="relative">
            <select
              id="status"
              className="w-full pl-10 pr-4 py-4 border border-gray-400 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-300 bg-gradient-to-br from-white to-slate-50 hover:border-gray-500 focus:transform focus:-translate-y-0.5 focus:shadow-lg"
              value={filters.status || 'all'}
              onChange={(e) => setFilters({ ...filters, status: e.target.value as any })}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="draft">Draft</option>
              <option value="completed">Completed</option>
            </select>
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <Buttons 
            onClick={() => setFilters({ status: 'all' })}
            className="inline-flex items-center px-4 py-2 text-sm font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all duration-200"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Clear all filters
          </Buttons>
        </div>
      )}

      {/* Bulk Actions */}
      {selectedWindows.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex gap-3">
            <Buttons
              onClick={onBulkArchive}
              className="inline-flex items-center px-4 py-2 text-sm font-semibold text-orange-600 hover:text-orange-800 bg-orange-50 hover:bg-orange-100 rounded-lg transition-all duration-200"
              disabled={loading}
            >
              <X size={16} className="mr-2" />
              Archive Selected ({selectedWindows.length})
            </Buttons>
            <Buttons
              onClick={onBulkDelete}
              className="inline-flex items-center px-4 py-2 text-sm font-semibold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 rounded-lg transition-all duration-200"
              disabled={loading}
            >
              <Trash2 size={16} className="mr-2" />
              Delete Selected ({selectedWindows.length})
            </Buttons>
          </div>
        </div>
      )}
    </div>
  );
}
