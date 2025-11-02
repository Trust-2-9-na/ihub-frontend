import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useStudentSubmissionWindows } from '../../../hooks/useStudentSubmissionWindows';
import SubmissionWindowCard from './SubmissionWindowCard';
import { Buttons } from '../../buttons';
import { TextInput } from '../../inputs';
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
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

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
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
        <div className="flex items-center justify-center">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mb-6">
              <RefreshCw size={32} className="text-blue-600 animate-spin" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Submission Windows</h3>
            <p className="text-gray-600">Please wait while we fetch the latest submission windows...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center mb-6">
            <XCircle size={32} className="text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Windows</h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <Buttons
            onClick={refreshWindows}
            variant="contained"
            color="primary"
            size="medium"
            className="shadow-sm"
          >
            Try Again
          </Buttons>
        </div>
      </div>
    );
  }

  const displayWindows = getFilteredWindows();

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Submission Windows</h2>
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
              variant="contained"
              color="primary"
              size="medium"
              className="shadow-sm"
            >
              <RefreshCw size={16} className="mr-2" />
              Refresh
            </Buttons>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Windows
            </label>
            <TextInput
              name="search"
              value={searchTerm}
              onChange={(value) => setSearchTerm(value)}
              placeholder="Search by title, description, school, or program..."
              className="w-full"
            />
          </div>

          {/* Status Filter Dropdown */}
          <div className="sm:w-64">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Status
            </label>
            <div className="relative" ref={dropdownRef}>
              <Buttons
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                variant="contained"
                color="primary"
                size="medium"
                className="w-full justify-between"
              >
                <div className="flex items-center">
                  <Filter size={16} className="mr-2" />
                  {statusFilter === 'all' ? 'All Windows' : 
                   statusFilter === 'active' ? 'Active Windows' :
                   statusFilter === 'upcoming' ? 'Upcoming Windows' : 'Closed Windows'}
                </div>
                <ChevronDown size={16} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </Buttons>
          
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-20 overflow-hidden">
              <div className="py-2">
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
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center justify-between transition-colors duration-150 ${
                      statusFilter === key ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
                    }`}
                  >
                    <span>{label}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      statusFilter === key ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
            </div>
          </div>
        </div>
      </div>

      {/* Windows List */}
      {displayWindows.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
              <Calendar size={32} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              {statusFilter === 'all' ? 'No submission windows found' : `No ${statusFilter} windows found`}
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              {statusFilter === 'all' 
                ? 'There are currently no submission windows available. Check back later for new opportunities.'
                : `There are currently no ${statusFilter} submission windows. Try selecting a different filter.`
              }
            </p>
            {searchTerm && (
              <Buttons
                onClick={() => setSearchTerm('')}
                variant="contained"
                color="primary"
                size="medium"
                className="shadow-sm"
              >
                Clear Search
              </Buttons>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Window Details
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    School & Program
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Timeline
                  </th>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {displayWindows.map((window) => {
                  const start = window.startDate ? new Date(window.startDate) : null;
                  const end = window.deadline ? new Date(window.deadline) : null;
                  const isSelected = selectedWindowId === window.id;
                  return (
                    <tr key={window.id} className={`hover:bg-gray-50 transition-colors duration-150 ${compact ? '' : 'hover:shadow-sm'}`}>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-900 mb-1">{window.title}</span>
                          {window.description && (
                            <span className="text-xs text-gray-500 line-clamp-2 max-w-[300px]">{window.description}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-gray-900">{window.school || '-'}</span>
                          <span className="text-xs text-gray-500">{window.program || '-'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <div className="text-sm text-gray-900">
                            <span className="font-medium">Start:</span> {start ? start.toLocaleDateString() : '-'}
                          </div>
                          <div className="text-sm text-gray-900">
                            <span className="font-medium">Deadline:</span> {end ? end.toLocaleDateString() : '-'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                            window.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : window.status === 'upcoming'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {window.status === 'active' && <CheckCircle size={12} className="mr-1" />}
                          {window.status === 'upcoming' && <Clock size={12} className="mr-1" />}
                          {window.status === 'closed' && <XCircle size={12} className="mr-1" />}
                          {window.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {window.status === 'active' ? (
                          <Link
                            href={{
                              pathname: '/dashboard/student/proposals/application-form',
                              query: { windowId: window.id },
                            }}
                          >
                            <Buttons 
                              variant="contained" 
                              color="primary" 
                              size="medium"
                              className="shadow-sm"
                            >
                              Apply Now
                            </Buttons>
                          </Link>
                        ) : (
                          <Buttons
                            variant="contained"
                            color="primary"
                            size="medium"
                            disabled
                            className="shadow-sm"
                            title={window.status === 'closed' ? 'Window is closed' : 'Window not active yet'}
                          >
                            {window.status === 'closed' ? 'Closed' : 'Not Available'}
                          </Buttons>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      
    </div>
  );
}
