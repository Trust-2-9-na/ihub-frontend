import React, { useState } from 'react';
import { useStudentSubmissionWindows } from '../../../hooks/useStudentSubmissionWindows';
import { SubmissionWindowCard } from '../card';
import { SubmissionWindowFilters } from './SubmissionWindowFilters';
import { SubmissionWindowSearch } from './SubmissionWindowSearch';
import { Buttons } from '../../buttons';
import { 
  RefreshCw, 
  Calendar
} from 'lucide-react';

interface SubmissionWindowsListProps {
  onSelectWindow?: (windowId: string) => void;
  showSelectButton?: boolean;
  selectedWindowId?: string;
  filter?: 'all' | 'active' | 'upcoming' | 'closed';
  compact?: boolean;
}

export function SubmissionWindowsList({
  onSelectWindow,
  showSelectButton = false,
  selectedWindowId,
  filter = 'all',
  compact = false
}: SubmissionWindowsListProps) {
  const {
    windows,
    activeWindows,
    upcomingWindows,
    closedWindows,
    loading,
    error,
    refreshWindows
  } = useStudentSubmissionWindows();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'upcoming' | 'closed'>(filter);

  // Filter windows based on search term and status
  const filteredWindows = windows.filter(window => {
    const matchesSearch = window.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         window.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         window.school?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         window.program?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || window.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getFilteredWindows = () => {
    switch (statusFilter) {
      case 'active':
        return activeWindows;
      case 'upcoming':
        return upcomingWindows;
      case 'closed':
        return closedWindows;
      default:
        return filteredWindows;
    }
  };

  const getStatusCounts = () => ({
    all: windows.length,
    active: activeWindows.length,
    upcoming: upcomingWindows.length,
    closed: closedWindows.length
  });

  const statusCounts = getStatusCounts();
  const displayWindows = getFilteredWindows();

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-gray-200 rounded w-1/3 animate-pulse"></div>
          <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
        </div>
        <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <Calendar size={48} className="mx-auto text-red-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Windows</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <Buttons
          onClick={refreshWindows}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Try Again
        </Buttons>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Search and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1">
          <SubmissionWindowSearch
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />
        </div>
        <div className="flex items-center space-x-2">
          <SubmissionWindowFilters
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            statusCounts={statusCounts}
          />
          <Buttons
            onClick={refreshWindows}
            className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            <RefreshCw className="w-4 h-4" />
          </Buttons>
        </div>
      </div>

      {/* Windows List */}
      {displayWindows.length === 0 ? (
        <div className="text-center py-12">
          <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {statusFilter === 'all' ? 'No submission windows found' : `No ${statusFilter} windows found`}
          </h3>
          <p className="text-gray-600 mb-4">
            {statusFilter === 'all' 
              ? 'There are currently no submission windows available.'
              : `There are currently no ${statusFilter} submission windows.`
            }
          </p>
          {searchTerm && (
            <Buttons
              onClick={() => setSearchTerm('')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Clear Search
            </Buttons>
          )}
        </div>
      ) : (
        <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
          {displayWindows.map((window) => (
            <SubmissionWindowCard
              key={window.id}
              window={window}
              onSelectWindow={onSelectWindow}
              showSelectButton={showSelectButton}
              selectedWindowId={selectedWindowId}
              compact={compact}
            />
          ))}
        </div>
      )}
    </div>
  );
}
