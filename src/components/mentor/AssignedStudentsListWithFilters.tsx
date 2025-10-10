import React, { useState, useMemo } from 'react';
import { Student } from '../../types/cohort';
import StudentFilters from '../../sections/Filter/Users/StudentFilters';
import StudentGridView from './StudentGridView';
import StudentListView from './StudentListView';

import { Buttons } from '../buttons';
interface AssignedStudentsListWithFiltersProps {
  students: Student[];
  onStudentUpdate: (studentId: string, updates: Partial<Student>) => void;
  loading?: boolean;
}

export interface StudentFilters {
  searchTerm: string;
  status: 'all' | 'active' | 'inactive' | 'pending';
  progress: 'all' | 'low' | 'medium' | 'high';
  specialization: string;
  sortBy: 'name' | 'progress' | 'lastActivity' | 'joinedAt';
  sortOrder: 'asc' | 'desc';
  viewMode: 'grid' | 'list';
}

const defaultFilters: StudentFilters = {
  searchTerm: '',
  status: 'all',
  progress: 'all',
  specialization: 'all',
  sortBy: 'name',
  sortOrder: 'asc',
  viewMode: 'grid'
};

export default function AssignedStudentsListWithFilters({ 
  students, 
  onStudentUpdate,
  loading = false 
}: AssignedStudentsListWithFiltersProps) {
  const [filters, setFilters] = useState<StudentFilters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);

  const filteredAndSortedStudents = useMemo(() => {
    let filtered = [...students];

    // Search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(student =>
        student.name.toLowerCase().includes(searchLower) ||
        student.email.toLowerCase().includes(searchLower) ||
        student.specialization?.toLowerCase().includes(searchLower) ||
        student.currentProject?.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(student => student.status === filters.status);
    }

    // Progress filter
    if (filters.progress !== 'all') {
      filtered = filtered.filter(student => {
        const progress = student.progress || 0;
        switch (filters.progress) {
          case 'low':
            return progress < 40;
          case 'medium':
            return progress >= 40 && progress < 80;
          case 'high':
            return progress >= 80;
          default:
            return true;
        }
      });
    }

    // Specialization filter
    if (filters.specialization !== 'all') {
      filtered = filtered.filter(student => student.specialization === filters.specialization);
    }

    // Sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (filters.sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'progress':
          aValue = a.progress || 0;
          bValue = b.progress || 0;
          break;
        case 'lastActivity':
          aValue = new Date(a.lastActivity || a.joinedAt).getTime();
          bValue = new Date(b.lastActivity || b.joinedAt).getTime();
          break;
        case 'joinedAt':
          aValue = new Date(a.joinedAt).getTime();
          bValue = new Date(b.joinedAt).getTime();
          break;
        default:
          return 0;
      }

      if (filters.sortOrder === 'asc') {
        return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
      } else {
        return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
      }
    });

    return filtered;
  }, [students, filters]);

  const specializations = useMemo(() => {
    const specs = new Set(students.map(s => s.specialization).filter(Boolean));
    return Array.from(specs).sort();
  }, [students]);

  const handleFilterChange = (newFilters: Partial<StudentFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleClearFilters = () => {
    setFilters(defaultFilters);
  };

  const hasActiveFilters = useMemo(() => {
    return (
      filters.searchTerm !== '' ||
      filters.status !== 'all' ||
      filters.progress !== 'all' ||
      filters.specialization !== 'all'
    );
  }, [filters]);

  const getProgressStats = () => {
    const total = students.length;
    const low = students.filter(s => (s.progress || 0) < 40).length;
    const medium = students.filter(s => {
      const progress = s.progress || 0;
      return progress >= 40 && progress < 80;
    }).length;
    const high = students.filter(s => (s.progress || 0) >= 80).length;

    return { total, low, medium, high };
  };

  const stats = getProgressStats();

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-96 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Assigned Students</h2>
            <p className="text-sm text-gray-600">
              {filteredAndSortedStudents.length} of {students.length} students
              {hasActiveFilters && ' (filtered)'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <Buttons onClick={() => handleFilterChange({ viewMode: 'grid' })}
              className={`p-2 rounded-md transition-colors ${
                filters.viewMode === 'grid'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </Buttons>
            <Buttons onClick={() => handleFilterChange({ viewMode: 'list' })}
              className={`p-2 rounded-md transition-colors ${
                filters.viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </Buttons>
          </div>

          {/* Filter Toggle */}
          <Buttons onClick={() => setShowFilters(!showFilters)}
            className={`inline-flex items-center px-3 py-1.5 border rounded-lg shadow-sm text-sm font-medium transition-all duration-200 ${
              showFilters || hasActiveFilters
                ? 'border-blue-300 text-blue-700 bg-blue-50'
                : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
            }`}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
            </svg>
            Filters
            {hasActiveFilters && (
              <span className="ml-2 inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {Object.values(filters).filter(v => v !== 'all' && v !== '' && v !== 'grid' && v !== 'asc').length}
              </span>
            )}
          </Buttons>
        </div>
      </div>

      {/* Progress Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-blue-600">Total Students</p>
              <p className="text-lg font-bold text-blue-900">{stats.total}</p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-lg border border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-red-600">Low Progress</p>
              <p className="text-lg font-bold text-red-900">{stats.low}</p>
            </div>
            <div className="p-2 bg-red-100 rounded-lg">
              <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="p-3 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-yellow-600">Medium Progress</p>
              <p className="text-lg font-bold text-yellow-900">{stats.medium}</p>
            </div>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-green-600">High Progress</p>
              <p className="text-lg font-bold text-green-900">{stats.high}</p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <StudentFilters
          filters={filters}
          specializations={specializations}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
          hasActiveFilters={hasActiveFilters}
        />
      )}

      {/* Students List/Grid */}
      {filteredAndSortedStudents.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {students.length === 0 ? 'No Students Assigned' : 'No Students Match Filters'}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {students.length === 0 
              ? 'You don\'t have any students assigned to you yet. Contact your administrator to get students assigned to your mentorship.'
              : 'Try adjusting your filters to see more students.'
            }
          </p>
          {students.length === 0 ? (
            <div className="text-center">
              <p className="text-sm text-gray-400 mb-4">
                Students are assigned by administrators through the cohort management system.
              </p>
            </div>
          ) : (
            <Buttons onClick={handleClearFilters}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
            >
              Clear Filters
            </Buttons>
          )}
        </div>
      ) : (
        <>
          {filters.viewMode === 'grid' ? (
            <StudentGridView 
              students={filteredAndSortedStudents}
              onStudentUpdate={onStudentUpdate}
            />
          ) : (
            <StudentListView 
              students={filteredAndSortedStudents}
              onStudentUpdate={onStudentUpdate}
            />
          )}
        </>
      )}
    </div>
  );
}
