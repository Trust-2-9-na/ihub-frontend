import React, { useState, useEffect } from 'react';

interface ReportFilters {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'all';
  cohortFilter: string;
  mentorFilter: string;
  reportType: 'overview' | 'cohorts' | 'students' | 'projects' | 'mentors';
}

interface CohortProgressData {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'upcoming' | 'completed';
  studentCount: number;
  maxStudents: number;
  averageProgress: number;
  completionRate: number;
  satisfactionScore: number;
  startDate: string;
  endDate: string;
  mentors: number;
  supervisors: number;
  projectsCompleted: number;
  totalProjects: number;
  students: {
    id: string;
    name: string;
    progress: number;
    status: 'active' | 'inactive' | 'graduated' | 'dropped';
    lastActivity: string;
  }[];
  trends: {
    enrollment: { date: string; count: number }[];
    progress: { date: string; average: number }[];
    satisfaction: { date: string; score: number }[];
  };
}

interface SupervisorCohortProgressProps {
  filters: ReportFilters;
}

export default function SupervisorCohortProgress({ filters }: SupervisorCohortProgressProps) {
  const [cohorts, setCohorts] = useState<CohortProgressData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCohort, setSelectedCohort] = useState<string | null>(null);

  useEffect(() => {
    fetchCohortData();
  }, [filters]);

  const fetchCohortData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockCohorts: CohortProgressData[] = [
        {
          id: '1',
          name: 'Computer Science 2024',
          status: 'active',
          studentCount: 25,
          maxStudents: 30,
          averageProgress: 78,
          completionRate: 85,
          satisfactionScore: 92,
          startDate: '2024-01-15',
          endDate: '2024-12-15',
          mentors: 3,
          supervisors: 2,
          projectsCompleted: 20,
          totalProjects: 25,
          students: [
            { id: 's1', name: 'Alice Johnson', progress: 85, status: 'active', lastActivity: '2024-03-12T14:30:00Z' },
            { id: 's2', name: 'Bob Smith', progress: 72, status: 'active', lastActivity: '2024-03-11T16:45:00Z' },
            { id: 's3', name: 'Carol Davis', progress: 95, status: 'active', lastActivity: '2024-03-12T10:20:00Z' },
            { id: 's4', name: 'David Wilson', progress: 45, status: 'inactive', lastActivity: '2024-02-28T09:15:00Z' },
            { id: 's5', name: 'Eva Brown', progress: 78, status: 'active', lastActivity: '2024-03-12T11:30:00Z' }
          ],
          trends: {
            enrollment: [
              { date: '2024-01-15', count: 0 },
              { date: '2024-02-15', count: 15 },
              { date: '2024-03-15', count: 25 }
            ],
            progress: [
              { date: '2024-01-15', average: 0 },
              { date: '2024-02-15', average: 45 },
              { date: '2024-03-15', average: 78 }
            ],
            satisfaction: [
              { date: '2024-01-15', score: 0 },
              { date: '2024-02-15', score: 88 },
              { date: '2024-03-15', score: 92 }
            ]
          }
        },
        {
          id: '2',
          name: 'Data Science 2024',
          status: 'active',
          studentCount: 18,
          maxStudents: 25,
          averageProgress: 65,
          completionRate: 72,
          satisfactionScore: 87,
          startDate: '2024-02-01',
          endDate: '2024-11-30',
          mentors: 2,
          supervisors: 1,
          projectsCompleted: 13,
          totalProjects: 18,
          students: [
            { id: 's6', name: 'Frank Miller', progress: 68, status: 'active', lastActivity: '2024-03-12T13:15:00Z' },
            { id: 's7', name: 'Grace Lee', progress: 82, status: 'active', lastActivity: '2024-03-12T15:30:00Z' },
            { id: 's8', name: 'Henry Chen', progress: 55, status: 'active', lastActivity: '2024-03-10T11:45:00Z' }
          ],
          trends: {
            enrollment: [
              { date: '2024-02-01', count: 0 },
              { date: '2024-02-15', count: 10 },
              { date: '2024-03-15', count: 18 }
            ],
            progress: [
              { date: '2024-02-01', average: 0 },
              { date: '2024-02-15', average: 30 },
              { date: '2024-03-15', average: 65 }
            ],
            satisfaction: [
              { date: '2024-02-01', score: 0 },
              { date: '2024-02-15', score: 82 },
              { date: '2024-03-15', score: 87 }
            ]
          }
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setCohorts(mockCohorts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cohort data');
      console.error('Error fetching cohort data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'upcoming':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStudentStatusColor = (status: string) => {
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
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
      {/* Cohort Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cohorts.map((cohort) => (
          <div key={cohort.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{cohort.name}</h3>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(cohort.status)}`}>
                {cohort.status.charAt(0).toUpperCase() + cohort.status.slice(1)}
              </span>
            </div>

            {/* Key Metrics */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Students</span>
                <span className="text-sm font-semibold text-gray-900">
                  {cohort.studentCount}/{cohort.maxStudents}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Average Progress</span>
                <span className={`text-sm font-semibold ${getProgressColor(cohort.averageProgress)}`}>
                  {cohort.averageProgress}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Completion Rate</span>
                <span className="text-sm font-semibold text-gray-900">
                  {cohort.completionRate}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Satisfaction</span>
                <span className="text-sm font-semibold text-gray-900">
                  {cohort.satisfactionScore}%
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-600">Overall Progress</span>
                <span className="text-xs font-medium text-gray-900">{cohort.averageProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    cohort.averageProgress >= 80
                      ? 'bg-green-500'
                      : cohort.averageProgress >= 60
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${cohort.averageProgress}%` }}
                ></div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 text-center mb-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-lg font-bold text-gray-900">{cohort.mentors}</div>
                <div className="text-xs text-gray-600">Mentors</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-lg font-bold text-gray-900">{cohort.supervisors}</div>
                <div className="text-xs text-gray-600">Supervisors</div>
              </div>
            </div>

            {/* Projects */}
            {cohort.totalProjects > 0 && (
              <div className="mb-4 pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Projects</span>
                  <span className="font-medium text-gray-900">
                    {cohort.projectsCompleted}/{cohort.totalProjects}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                  <div
                    className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${(cohort.projectsCompleted / cohort.totalProjects) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="pt-3 border-t border-gray-200">
              <div className="text-xs text-gray-500 mb-3">
                <div>Start: {formatDate(cohort.startDate)}</div>
                <div>End: {formatDate(cohort.endDate)}</div>
              </div>
              
              {/* View Details Button */}
              <button
                onClick={() => setSelectedCohort(selectedCohort === cohort.id ? null : cohort.id)}
                className="w-full text-sm text-blue-600 hover:text-blue-800 font-medium py-2 px-3 rounded-lg hover:bg-blue-50 transition-colors"
              >
                {selectedCohort === cohort.id ? 'Hide Details' : 'View Details'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Cohort Details */}
      {selectedCohort && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {(() => {
            const cohort = cohorts.find(c => c.id === selectedCohort);
            if (!cohort) return null;

            return (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {cohort.name} - Student Details
                </h3>
                
                <div className="space-y-3">
                  {cohort.students.map((student) => (
                    <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-white">
                            {student.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{student.name}</div>
                          <div className="text-xs text-gray-600">
                            Last active: {formatDate(student.lastActivity)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <div className="text-center">
                          <div className={`text-sm font-semibold ${getProgressColor(student.progress)}`}>
                            {student.progress}%
                          </div>
                          <div className="text-xs text-gray-600">Progress</div>
                        </div>
                        
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStudentStatusColor(student.status)}`}>
                          {student.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Summary Stats */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Cohort Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">
              {cohorts.filter(c => c.status === 'active').length}
            </div>
            <div className="text-sm text-gray-600">Active Cohorts</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {cohorts.reduce((sum, cohort) => sum + cohort.studentCount, 0)}
            </div>
            <div className="text-sm text-gray-600">Total Students</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">
              {Math.round(cohorts.reduce((sum, cohort) => sum + cohort.averageProgress, 0) / cohorts.length) || 0}%
            </div>
            <div className="text-sm text-gray-600">Avg. Progress</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">
              {Math.round(cohorts.reduce((sum, cohort) => sum + cohort.satisfactionScore, 0) / cohorts.length) || 0}%
            </div>
            <div className="text-sm text-gray-600">Avg. Satisfaction</div>
          </div>
        </div>
      </div>
    </div>
  );
}
