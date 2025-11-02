import React, { useState, useEffect } from 'react';

import { Buttons } from '../buttons/index';
interface ReportFilters {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'all';
  cohortFilter: string;
  mentorFilter: string;
  reportType: 'overview' | 'cohorts' | 'students' | 'projects' | 'mentors';
}

interface StudentData {
  id: string;
  name: string;
  email: string;
  cohort: string;
  mentor: string;
  status: 'active' | 'inactive' | 'graduated' | 'dropped';
  progress: number;
  projectsCompleted: number;
  totalProjects: number;
  satisfactionScore: number;
  lastActivity: string;
  joinDate: string;
  specialization: string;
  yearOfStudy: string;
  performance: {
    assignments: number;
    participation: number;
    collaboration: number;
    innovation: number;
  };
}

interface StudentAnalyticsProps {
  filters: ReportFilters;
}

export default function StudentAnalytics({ filters }: StudentAnalyticsProps) {
  const [students, setStudents] = useState<StudentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'progress' | 'satisfaction' | 'projects'>('progress');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    fetchStudentData();
  }, [filters]);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockStudents: StudentData[] = [
        {
          id: '1',
          name: 'Alice Johnson',
          email: 'alice.johnson@student.edu',
          cohort: 'Computer Science 2024',
          mentor: 'Dr. Sarah Chen',
          status: 'active',
          progress: 85,
          projectsCompleted: 4,
          totalProjects: 5,
          satisfactionScore: 92,
          lastActivity: '2024-03-12T14:30:00Z',
          joinDate: '2024-01-15T00:00:00Z',
          specialization: 'Machine Learning',
          yearOfStudy: '3rd Year',
          performance: {
            assignments: 90,
            participation: 88,
            collaboration: 85,
            innovation: 92
          }
        },
        {
          id: '2',
          name: 'Bob Smith',
          email: 'bob.smith@student.edu',
          cohort: 'Data Science 2024',
          mentor: 'Prof. Michael Rodriguez',
          status: 'active',
          progress: 72,
          projectsCompleted: 3,
          totalProjects: 4,
          satisfactionScore: 87,
          lastActivity: '2024-03-11T16:45:00Z',
          joinDate: '2024-02-01T00:00:00Z',
          specialization: 'Data Analysis',
          yearOfStudy: '2nd Year',
          performance: {
            assignments: 85,
            participation: 82,
            collaboration: 88,
            innovation: 80
          }
        },
        {
          id: '3',
          name: 'Carol Davis',
          email: 'carol.davis@student.edu',
          cohort: 'Computer Science 2024',
          mentor: 'Dr. Sarah Chen',
          status: 'active',
          progress: 95,
          projectsCompleted: 5,
          totalProjects: 5,
          satisfactionScore: 96,
          lastActivity: '2024-03-12T10:20:00Z',
          joinDate: '2024-01-15T00:00:00Z',
          specialization: 'Software Engineering',
          yearOfStudy: '4th Year',
          performance: {
            assignments: 95,
            participation: 92,
            collaboration: 90,
            innovation: 95
          }
        },
        {
          id: '4',
          name: 'David Wilson',
          email: 'david.wilson@student.edu',
          cohort: 'Engineering 2024',
          mentor: 'Dr. Emily Johnson',
          status: 'inactive',
          progress: 45,
          projectsCompleted: 1,
          totalProjects: 3,
          satisfactionScore: 70,
          lastActivity: '2024-02-28T09:15:00Z',
          joinDate: '2024-01-20T00:00:00Z',
          specialization: 'Cybersecurity',
          yearOfStudy: '3rd Year',
          performance: {
            assignments: 60,
            participation: 55,
            collaboration: 65,
            innovation: 50
          }
        },
        {
          id: '5',
          name: 'Eva Brown',
          email: 'eva.brown@student.edu',
          cohort: 'Data Science 2024',
          mentor: 'Prof. Michael Rodriguez',
          status: 'active',
          progress: 78,
          projectsCompleted: 3,
          totalProjects: 4,
          satisfactionScore: 89,
          lastActivity: '2024-03-12T11:30:00Z',
          joinDate: '2024-02-01T00:00:00Z',
          specialization: 'Machine Learning',
          yearOfStudy: '2nd Year',
          performance: {
            assignments: 88,
            participation: 85,
            collaboration: 82,
            innovation: 85
          }
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setStudents(mockStudents);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch student data');
      console.error('Error fetching student data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-yellow-100 text-yellow-800';
      case 'graduated':
        return 'bg-blue-100 text-blue-800';
      case 'dropped':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const sortedStudents = [...students].sort((a, b) => {
    let aValue: number | string;
    let bValue: number | string;

    switch (sortBy) {
      case 'name':
        aValue = a.name;
        bValue = b.name;
        break;
      case 'progress':
        aValue = a.progress;
        bValue = b.progress;
        break;
      case 'satisfaction':
        aValue = a.satisfactionScore;
        bValue = b.satisfactionScore;
        break;
      case 'projects':
        aValue = a.projectsCompleted;
        bValue = b.projectsCompleted;
        break;
      default:
        aValue = a.progress;
        bValue = b.progress;
    }

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortOrder === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    } else {
      return sortOrder === 'asc' 
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    }
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-sm text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Students</p>
              <p className="text-3xl font-bold text-blue-900">{students.length}</p>
              <p className="text-xs text-blue-600">Across all cohorts</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Active Students</p>
              <p className="text-3xl font-bold text-green-900">
                {students.filter(s => s.status === 'active').length}
              </p>
              <p className="text-xs text-green-600">
                {Math.round((students.filter(s => s.status === 'active').length / students.length) * 100)}% of total
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Avg. Progress</p>
              <p className="text-3xl font-bold text-purple-900">
                {Math.round(students.reduce((sum, s) => sum + s.progress, 0) / students.length)}%
              </p>
              <p className="text-xs text-purple-600">Across all students</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Avg. Satisfaction</p>
              <p className="text-3xl font-bold text-yellow-900">
                {Math.round(students.reduce((sum, s) => sum + s.satisfactionScore, 0) / students.length)}%
              </p>
              <p className="text-xs text-yellow-600">Student feedback</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Student Performance</h3>
          
          {/* Sort Controls */}
          <div className="flex items-center space-x-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="progress">Sort by Progress</option>
              <option value="satisfaction">Sort by Satisfaction</option>
              <option value="projects">Sort by Projects</option>
              <option value="name">Sort by Name</option>
            </select>
            
            <Buttons 
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              variant="outlined"
              color="default"
              size="small"
              title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
            >
              <svg 
                className={`w-4 h-4 transition-transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </Buttons>
          </div>
        </div>

        <div className="space-y-4">
          {sortedStudents.map((student) => (
            <div key={student.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              {/* Avatar */}
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-white">
                  {getInitials(student.name)}
                </span>
              </div>

              {/* Student Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="text-sm font-semibold text-gray-900 truncate">
                    {student.name}
                  </h4>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
                    {student.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate">{student.email}</p>
                <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                  <span>{student.cohort}</span>
                  <span>•</span>
                  <span>{student.specialization}</span>
                  <span>•</span>
                  <span>{student.yearOfStudy}</span>
                </div>
              </div>

              {/* Progress */}
              <div className="text-center min-w-0">
                <div className={`text-lg font-bold ${getProgressColor(student.progress)}`}>
                  {student.progress}%
                </div>
                <div className="text-xs text-gray-600">Progress</div>
              </div>

              {/* Projects */}
              <div className="text-center min-w-0">
                <div className="text-lg font-bold text-gray-900">
                  {student.projectsCompleted}/{student.totalProjects}
                </div>
                <div className="text-xs text-gray-600">Projects</div>
              </div>

              {/* Satisfaction */}
              <div className="text-center min-w-0">
                <div className="text-lg font-bold text-gray-900">
                  {student.satisfactionScore}%
                </div>
                <div className="text-xs text-gray-600">Satisfaction</div>
              </div>

              {/* Performance Breakdown */}
              <div className="hidden lg:flex items-center space-x-2">
                <div className="text-xs text-center">
                  <div className="font-semibold text-gray-900">{student.performance.assignments}</div>
                  <div className="text-gray-600">Assign</div>
                </div>
                <div className="text-xs text-center">
                  <div className="font-semibold text-gray-900">{student.performance.participation}</div>
                  <div className="text-gray-600">Partic</div>
                </div>
                <div className="text-xs text-center">
                  <div className="font-semibold text-gray-900">{student.performance.collaboration}</div>
                  <div className="text-gray-600">Collab</div>
                </div>
                <div className="text-xs text-center">
                  <div className="font-semibold text-gray-900">{student.performance.innovation}</div>
                  <div className="text-gray-600">Innov</div>
                </div>
              </div>

              {/* Last Activity */}
              <div className="text-right min-w-0">
                <div className="text-xs text-gray-600">
                  {formatDate(student.lastActivity)}
                </div>
                <div className="text-xs text-gray-500">Last active</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
