import React from 'react';
import { User, Cohort } from '../../types/user';

import { Buttons } from '../../components/buttons/index';
interface DataManagementSectionProps<T> {
  // Data
  data: T[];
  loading: boolean;
  error: string | null;
  
  // Stats
  stats?: {
    total: number;
    active: number;
    pending?: number;
    disabled?: number;
  };
  
  // Filters
  filters: any;
  onFiltersChange: (filters: any) => void;
  onClearFilters: () => void;
  
  // Actions
  onAdd?: () => void;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onBulkAction?: (action: string, items: T[]) => void;
  onExport?: () => void;
  onRefresh?: () => void;
  
  // Configuration
  title: string;
  description?: string;
  searchPlaceholder?: string;
  showAddButton?: boolean;
  showExportButton?: boolean;
  showBulkActions?: boolean;
  
  // Custom renderers
  renderHeader?: () => React.ReactNode;
  renderStats?: () => React.ReactNode;
  renderFilters?: () => React.ReactNode;
  renderTable?: () => React.ReactNode;
  renderEmptyState?: () => React.ReactNode;
  
  // Children
  children?: React.ReactNode;
}

export function DataManagementSection<T>({
  data,
  loading,
  error,
  stats,
  filters,
  onFiltersChange,
  onClearFilters,
  onAdd,
  onEdit,
  onDelete,
  onBulkAction,
  onExport,
  onRefresh,
  title,
  description,
  searchPlaceholder = "Search...",
  showAddButton = true,
  showExportButton = true,
  showBulkActions = true,
  renderHeader,
  renderStats,
  renderFilters,
  renderTable,
  renderEmptyState,
  children
}: DataManagementSectionProps<T>) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23f8fafc%22%20fill-opacity%3D%220.4%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%221.5%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30"></div>
      
      <div className="relative space-y-8 p-6">
        {/* Header */}
        <div className="relative">
          {renderHeader ? renderHeader() : (
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl p-8 shadow-2xl border border-blue-100">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-200/20 to-indigo-200/20 rounded-full -translate-y-16 translate-x-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-200/20 to-pink-200/20 rounded-full translate-y-12 -translate-x-12"></div>
              
              <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between">
                <div className="mb-6 lg:mb-0">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white"></div>
                    </div>
                    <div>
                      <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                        {title}
                      </h1>
                      {description && (
                        <p className="mt-2 text-lg text-gray-600 font-medium">
                          {description}
                        </p>
                      )}
                      <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                          <span>System Active</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                          <span>Real-time Updates</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  {showExportButton && onExport && (
                    <Buttons onClick={onExport}
                      className="group inline-flex items-center justify-center px-6 py-3 border-2 border-gray-200 rounded-xl shadow-lg text-sm font-semibold text-gray-700 bg-white/80 backdrop-blur-sm hover:bg-white hover:border-gray-300 focus:outline-none focus:ring-4 focus:ring-blue-500/20 transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1"
                    >
                      <svg className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Export Data
                    </Buttons>
                  )}
                  
                  {showAddButton && onAdd && (
                    <Buttons onClick={onAdd}
                      className="group inline-flex items-center justify-center px-8 py-3 border-2 border-transparent rounded-xl shadow-xl text-sm font-bold text-white bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-4 focus:ring-green-500/30 transition-all duration-300 hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105"
                    >
                      <div className="mr-3 p-1 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors duration-300">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                      </div>
                      Add New
                      <div className="ml-2 w-2 h-2 bg-white/60 rounded-full group-hover:bg-white/80 transition-colors duration-300"></div>
                    </Buttons>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        {stats && (
          <div className="relative">
            {renderStats ? renderStats() : (
              <div className="relative overflow-hidden bg-white shadow-2xl rounded-3xl border border-gray-100">
                <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-100/30 to-indigo-100/30 rounded-full -translate-y-20 translate-x-20"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-purple-100/30 to-pink-100/30 rounded-full translate-y-16 -translate-x-16"></div>
                
                <div className="relative px-8 py-8">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="group relative bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-gray-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 overflow-hidden">
                      <div className="relative flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-600 mb-2">Total</p>
                          <p className="text-4xl font-bold text-gray-900">{stats.total}</p>
                        </div>
                        <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-xl">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    
                    <div className="group relative bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6 border border-gray-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 overflow-hidden">
                      <div className="relative flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-gray-600 mb-2">Active</p>
                          <p className="text-4xl font-bold text-gray-900">{stats.active}</p>
                        </div>
                        <div className="p-4 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-xl">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    
                    {stats.pending !== undefined && (
                      <div className="group relative bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl p-6 border border-gray-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 overflow-hidden">
                        <div className="relative flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-gray-600 mb-2">Pending</p>
                            <p className="text-4xl font-bold text-gray-900">{stats.pending}</p>
                          </div>
                          <div className="p-4 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-2xl shadow-xl">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {stats.disabled !== undefined && (
                      <div className="group relative bg-gradient-to-br from-red-50 to-red-100 rounded-2xl p-6 border border-gray-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 overflow-hidden">
                        <div className="relative flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-gray-600 mb-2">Disabled</p>
                            <p className="text-4xl font-bold text-gray-900">{stats.disabled}</p>
                          </div>
                          <div className="p-4 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl shadow-xl">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Filters */}
        <div className="relative">
          {renderFilters ? renderFilters() : (
            <div className="bg-white shadow rounded-lg p-4 flex flex-wrap gap-4">
              <input
                type="text"
                placeholder={searchPlaceholder}
                className="border rounded px-3 py-2 flex-grow"
                value={filters.searchTerm || ''}
                onChange={(e) => onFiltersChange({ ...filters, searchTerm: e.target.value })}
              />
              <Buttons onClick={onClearFilters}
                className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
              >
                Clear Filters
              </Buttons>
              {onRefresh && (
                <Buttons variant="contained" color="add" onClick={onRefresh}
                  
                >
                  Refresh
                </Buttons>
              )}
            </div>
          )}
        </div>

        {/* Bulk Actions */}
        {showBulkActions && data.length > 0 && (
          <div className="relative">
            <div className="bg-white shadow rounded-lg p-4 flex gap-4">
              <Buttons variant="contained" color="success">
                Enable Selected
              </Buttons>
              <Buttons variant="contained" color="warning">
                Disable Selected
              </Buttons>
              <Buttons variant="contained" color="error">
                Delete Selected
              </Buttons>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="relative">
          {loading ? (
            <div className="flex items-center justify-center min-h-64">
              <div className="text-center">
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-400 animate-ping"></div>
                </div>
                <p className="mt-4 text-lg font-medium text-gray-600">Loading...</p>
              </div>
            </div>
          ) : error ? (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
              <strong className="font-bold">Error!</strong>
              <span className="block sm:inline"> {error}</span>
            </div>
          ) : data.length === 0 ? (
            renderEmptyState ? renderEmptyState() : (
              <div className="text-center py-12">
                <div className="mx-auto h-12 w-12 text-gray-400">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No data found</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by adding a new item.</p>
              </div>
            )
          ) : (
            renderTable ? renderTable() : children
          )}
        </div>
      </div>
    </div>
  );
}
