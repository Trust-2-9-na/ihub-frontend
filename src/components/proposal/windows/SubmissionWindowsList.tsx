import React, { useState } from 'react';
import Link from 'next/link';
import { useStudentSubmissionWindows } from '../../../hooks/useStudentSubmissionWindows';
import SubmissionWindowCard from './SubmissionWindowCard';
import { Buttons } from '../../buttons';
import { 
  RefreshCw, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  Filter,
  Search,
  ChevronDown
} from 'lucide-react';

interface SubmissionWindowsListProps {
  onSelectWindow?: (windowId: string) => void;
  showSelectButton?: boolean;
  selectedWindowId?: string;
  filter?: 'all' | 'active' | 'upcoming' | 'closed';
  compact?: boolean;
}

export default function SubmissionWindowsList({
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
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <RefreshCw size={32} className="mx-auto text-gray-400 mb-4 animate-spin" />
          <p className="text-gray-600">Loading submission windows...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <XCircle size={48} className="mx-auto text-red-400 mb-4" />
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

  const displayWindows = getFilteredWindows();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Submission Windows</h2>
          <p className="text-gray-600">
            {statusFilter === 'all' 
              ? `Showing ${displayWindows.length} of ${windows.length} windows`
              : `Showing ${displayWindows.length} ${statusFilter} windows`
            }
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Buttons
            onClick={refreshWindows}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <RefreshCw size={16} className="mr-2" />
            Refresh
          </Buttons>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-row sm:flex-row justify-between gap-4">
        {/* Search */}
        <div className="flex-1">
          <div className="relative">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search windows..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Status Filter Dropdown */}
        <div className="relative">
          <Buttons
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Filter size={16} className="mr-2" />
            {statusFilter === 'all' ? 'All Windows' : 
             statusFilter === 'active' ? 'Active Windows' :
             statusFilter === 'upcoming' ? 'Upcoming Windows' : 'Closed Windows'}
            <ChevronDown size={16} className="ml-2" />
          </Buttons>
          
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
              <div className="py-1">
                {[
                  { key: 'all', label: 'All Windows', count: statusCounts.all },
                  { key: 'active', label: 'Active Windows', count: statusCounts.active },
                  { key: 'upcoming', label: 'Upcoming Windows', count: statusCounts.upcoming },
                  { key: 'closed', label: 'Closed Windows', count: statusCounts.closed }
                ].map(({ key, label, count }) => (
                  <button
                    key={key}
                    onClick={() => {
                      setStatusFilter(key as any);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 flex items-center justify-between ${
                      statusFilter === key ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                    }`}
                  >
                    <span>{label}</span>
                    <span className="text-xs text-gray-500">({count})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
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
        <div className="w-full overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">School</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Start</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deadline</th>
                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {displayWindows.map((window) => {
                const start = window.startDate ? new Date(window.startDate) : null;
                const end = window.deadline ? new Date(window.deadline) : null;
                const isSelected = selectedWindowId === window.id;
                return (
                  <tr key={window.id} className={compact ? '' : 'hover:bg-gray-50'}>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900">{window.title}</span>
                        {window.description && (
                          <span className="text-xs text-gray-500 truncate max-w-[420px]">{window.description}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{window.school || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{window.program || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{start ? start.toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{end ? end.toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          `inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ` +
                          (window.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : window.status === 'upcoming'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800')
                        }
                      >
                        {window.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {window.status === 'active' ? (
                        <Link
                          href={{
                            pathname: '/dashboard/student/proposals/application-form',
                            query: { windowId: window.id },
                          }}
                        >
                          <Buttons className="px-3 py-1.5 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700">
                            Apply
                          </Buttons>
                        </Link>
                      ) : (
                        <Buttons
                          className="px-3 py-1.5 text-sm rounded-md bg-gray-300 text-gray-600"
                          disabled
                          title={window.status === 'closed' ? 'Window is closed' : 'Window not active yet'}
                        >
                          Unavailable
                        </Buttons>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      
    </div>
  );
}
