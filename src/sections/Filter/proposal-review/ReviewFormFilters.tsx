import React from 'react';
import { Search, Filter, X, Calendar, User, FileText } from 'lucide-react';
import { ProposalReviewFilters, WindowWithProposals } from '../../../types/proposalReview';

import { Buttons } from '../../../components/buttons/index';
interface ReviewFormFiltersProps {
  filters: ProposalReviewFilters;
  onFiltersChange: (key: keyof ProposalReviewFilters, value: string) => void;
  onClearFilters: () => void;
  windows: WindowWithProposals[];
}

export default function ReviewFormFilters({ 
  filters, 
  onFiltersChange, 
  onClearFilters, 
  windows 
}: ReviewFormFiltersProps) {
  const hasActiveFilters = Object.values(filters).some(value => value !== undefined && value !== '');

  return (
    <div className="relative overflow-hidden bg-white shadow-2xl rounded-2xl border border-gray-100">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-100/20 to-indigo-100/20 rounded-full -translate-y-12 translate-x-12"></div>
      <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-purple-100/20 to-pink-100/20 rounded-full translate-y-8 -translate-x-8"></div>
      
      <div className="relative p-6">
        <div className="flex items-center space-x-4 mb-6">
          <div className="relative">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
              <Filter className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white"></div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Filter Proposals</h3>
            <p className="text-sm text-gray-600 font-medium">Refine your review list with advanced filters</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search proposals..."
              value={filters.search || ''}
              onChange={(e) => onFiltersChange('search', e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 backdrop-blur-sm"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FileText className="h-5 w-5 text-gray-400" />
            </div>
            <select
              value={filters.status || ''}
              onChange={(e) => onFiltersChange('status', e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 backdrop-blur-sm appearance-none"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Window Filter */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-gray-400" />
            </div>
            <select
              value={filters.windowId || ''}
              onChange={(e) => onFiltersChange('windowId', e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 backdrop-blur-sm appearance-none"
            >
              <option value="">All Windows</option>
              {windows.map((window) => (
                <option key={window.windowId} value={window.windowId}>
                  {window.windowTitle}
                </option>
              ))}
            </select>
          </div>

          {/* Student Filter */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Student name or email..."
              value={filters.studentId || ''}
              onChange={(e) => onFiltersChange('studentId', e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 backdrop-blur-sm"
            />
          </div>
        </div>

        {/* Date Range Filters */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
            <input
              type="date"
              value={filters.dateFrom || ''}
              onChange={(e) => onFiltersChange('dateFrom', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 backdrop-blur-sm"
            />
          </div>
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
            <input
              type="date"
              value={filters.dateTo || ''}
              onChange={(e) => onFiltersChange('dateTo', e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white/80 backdrop-blur-sm"
            />
          </div>
        </div>

        {/* Filter Actions */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {hasActiveFilters && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                <span>Filters active</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            {hasActiveFilters && (
              <Buttons onClick={onClearFilters}
                className="group inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-all duration-200"
              >
                <X className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform duration-200" />
                Clear Filters
              </Buttons>
            )}
            
            <div className="text-sm text-gray-500">
              {windows.reduce((total, window) => total + window.proposals.length, 0)} total proposals
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
