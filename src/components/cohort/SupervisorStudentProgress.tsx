import React, { useState, useEffect } from 'react';
import { colors, getStatusColor } from '../../styles/components/theme/colors';

interface ReportFilters {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'all';
  cohortFilter: string;
  mentorFilter: string;
  reportType: 'overview' | 'cohorts' | 'students' | 'projects' | 'mentors';
}

interface StudentProgressData {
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
  recentActivities: {
    id: string;
    type: 'assignment' | 'project' | 'meeting' | 'milestone';
    title: string;
    date: string;
    status: 'completed' | 'pending' | 'overdue';
  }[];
}

interface SupervisorStudentProgressProps {
  filters: ReportFilters;
}

export default function SupervisorStudentProgress({ filters }: SupervisorStudentProgressProps) {
  const [students, setStudents] = useState<StudentProgressData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'progress' | 'satisfaction' | 'projects'>('progress');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);

  useEffect(() => {
    fetchStudentData();
  }, [filters]);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockStudents: StudentProgressData[] = [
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
          },
          recentActivities: [
            { id: 'a1', type: 'project', title: 'ML Model Implementation', date: '2024-03-12T14:30:00Z', status: 'completed' },
            { id: 'a2', type: 'assignment', title: 'Data Analysis Report', date: '2024-03-10T10:00:00Z', status: 'completed' },
            { id: 'a3', type: 'meeting', title: 'Weekly Progress Review', date: '2024-03-08T15:00:00Z', status: 'completed' }
          ]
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
          },
          recentActivities: [
            { id: 'b1', type: 'assignment', title: 'Statistical Analysis', date: '2024-03-11T16:45:00Z', status: 'completed' },
            { id: 'b2', type: 'project', title: 'Data Visualization Dashboard', date: '2024-03-09T14:00:00Z', status: 'pending' },
            { id: 'b3', type: 'milestone', title: 'Mid-term Review', date: '2024-03-05T11:00:00Z', status: 'completed' }
          ]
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
          },
          recentActivities: [
            { id: 'c1', type: 'project', title: 'Final Capstone Project', date: '2024-03-12T10:20:00Z', status: 'completed' },
            { id: 'c2', type: 'assignment', title: 'Code Review Exercise', date: '2024-03-10T09:00:00Z', status: 'completed' },
            { id: 'c3', type: 'meeting', title: 'Thesis Defense Prep', date: '2024-03-07T16:00:00Z', status: 'completed' }
          ]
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
          },
          recentActivities: [
            { id: 'd1', type: 'assignment', title: 'Security Assessment', date: '2024-02-28T09:15:00Z', status: 'overdue' },
            { id: 'd2', type: 'project', title: 'Penetration Testing Lab', date: '2024-02-20T14:00:00Z', status: 'pending' },
            { id: 'd3', type: 'meeting', title: 'Progress Check-in', date: '2024-02-15T11:00:00Z', status: 'completed' }
          ]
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
          },
          recentActivities: [
            { id: 'e1', type: 'project', title: 'Neural Network Implementation', date: '2024-03-12T11:30:00Z', status: 'completed' },
            { id: 'e2', type: 'assignment', title: 'Algorithm Analysis', date: '2024-03-09T13:00:00Z', status: 'completed' },
            { id: 'e3', type: 'milestone', title: 'Project Demo', date: '2024-03-06T15:30:00Z', status: 'completed' }
          ]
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
        return 'bg-success/10 text-success';
      case 'inactive':
        return 'bg-warning/10 text-warning';
      case 'graduated':
        return 'bg-info/10 text-info';
      case 'dropped':
        return 'bg-error/10 text-error';
      default:
        return 'bg-background-tertiary text-text-tertiary';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-success';
    if (progress >= 60) return 'text-warning';
    return 'text-error';
  };

  const getActivityStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-success/10 text-success';
      case 'pending':
        return 'bg-warning/10 text-warning';
      case 'overdue':
        return 'bg-error/10 text-error';
      default:
        return 'bg-background-tertiary text-text-tertiary';
    }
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
            <div key={i} className="bg-background-primary rounded-xl shadow-sm border border-border-primary p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-background-tertiary rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-background-tertiary rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-background-tertiary rounded w-full"></div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-background-primary rounded-xl shadow-sm border border-border-primary p-6">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-16 bg-background-secondary rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-background-primary rounded-xl shadow-sm border border-border-primary p-6">
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="h-6 w-6 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-sm text-error">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-primary-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-primary-600">Total Students</p>
              <p className="text-3xl font-bold text-primary-700">{students.length}</p>
              <p className="text-xs text-primary-600">Under supervision</p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-success">Active Students</p>
              <p className="text-3xl font-bold text-success">
                {students.filter(s => s.status === 'active').length}
              </p>
              <p className="text-xs text-success">
                {Math.round((students.filter(s => s.status === 'active').length / students.length) * 100)}% of total
              </p>
            </div>
            <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-400">Avg. Progress</p>
              <p className="text-3xl font-bold text-secondary-700">
                {Math.round(students.reduce((sum, s) => sum + s.progress, 0) / students.length)}%
              </p>
              <p className="text-xs text-secondary-400">Overall performance</p>
            </div>
            <div className="w-12 h-12 bg-secondary-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-warning">Avg. Satisfaction</p>
              <p className="text-3xl font-bold text-warning">
                {Math.round(students.reduce((sum, s) => sum + s.satisfactionScore, 0) / students.length)}%
              </p>
              <p className="text-xs text-warning">Student feedback</p>
            </div>
            <div className="w-12 h-12 bg-warning/10 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Student List */}
      <div className="bg-background-primary rounded-xl shadow-sm border border-border-primary p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-text-primary">Student Performance Overview</h3>
          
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
            
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-background-secondary focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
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
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {sortedStudents.map((student) => (
            <div key={student.id} className="flex items-center space-x-4 p-4 bg-background-secondary rounded-lg hover:bg-background-secondary transition-colors">
              {/* Avatar */}
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-white">
                  {getInitials(student.name)}
                </span>
              </div>

              {/* Student Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="text-sm font-semibold text-text-primary truncate">
                    {student.name}
                  </h4>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
                    {student.status}
                  </span>
                </div>
                <p className="text-sm text-text-secondary truncate">{student.email}</p>
                <div className="flex items-center space-x-4 text-xs text-text-tertiary mt-1">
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
                <div className="text-xs text-text-secondary">Progress</div>
              </div>

              {/* Projects */}
              <div className="text-center min-w-0">
                <div className="text-lg font-bold text-text-primary">
                  {student.projectsCompleted}/{student.totalProjects}
                </div>
                <div className="text-xs text-text-secondary">Projects</div>
              </div>

              {/* Satisfaction */}
              <div className="text-center min-w-0">
                <div className="text-lg font-bold text-text-primary">
                  {student.satisfactionScore}%
                </div>
                <div className="text-xs text-text-secondary">Satisfaction</div>
              </div>

              {/* Performance Breakdown */}
              <div className="hidden lg:flex items-center space-x-2">
                <div className="text-xs text-center">
                  <div className="font-semibold text-text-primary">{student.performance.assignments}</div>
                  <div className="text-text-secondary">Assign</div>
                </div>
                <div className="text-xs text-center">
                  <div className="font-semibold text-text-primary">{student.performance.participation}</div>
                  <div className="text-text-secondary">Partic</div>
                </div>
                <div className="text-xs text-center">
                  <div className="font-semibold text-text-primary">{student.performance.collaboration}</div>
                  <div className="text-text-secondary">Collab</div>
                </div>
                <div className="text-xs text-center">
                  <div className="font-semibold text-text-primary">{student.performance.innovation}</div>
                  <div className="text-text-secondary">Innov</div>
                </div>
              </div>

              {/* Last Activity */}
              <div className="text-right min-w-0">
                <div className="text-xs text-text-secondary">
                  {formatDate(student.lastActivity)}
                </div>
                <div className="text-xs text-text-tertiary">Last active</div>
              </div>

              {/* View Details Button */}
              <button
                onClick={() => setSelectedStudent(selectedStudent === student.id ? null : student.id)}
                className="px-3 py-1 text-xs text-primary-600 hover:text-blue-800 font-medium rounded-lg hover:bg-primary-50 transition-colors"
              >
                {selectedStudent === student.id ? 'Hide' : 'Details'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Student Details */}
      {selectedStudent && (
        <div className="bg-background-primary rounded-xl shadow-sm border border-border-primary p-6">
          {(() => {
            const student = students.find(s => s.id === selectedStudent);
            if (!student) return null;

            return (
              <div>
                <h3 className="text-lg font-semibold text-text-primary mb-4">
                  {student.name} - Recent Activities
                </h3>
                
                <div className="space-y-3">
                  {student.recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-3 bg-background-secondary rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-white">
                            {activity.type.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-text-primary">{activity.title}</div>
                          <div className="text-xs text-text-secondary">
                            {activity.type.charAt(0).toUpperCase() + activity.type.slice(1)} • {formatDate(activity.date)}
                          </div>
                        </div>
                      </div>
                      
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getActivityStatusColor(activity.status)}`}>
                        {activity.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
