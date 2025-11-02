import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../components/guards/ProfileCompletionGuard';
import { Student } from '../../../types/cohort';
import { Buttons } from '../../../components/buttons/index';
import { getMentorCohorts, CohortAPI } from '../../../lib/api/cohorts';

export default function MentorDashboardPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [cohorts, setCohorts] = useState<CohortAPI[]>([]);
  const [cohortsLoading, setCohortsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    pendingStudents: 0,
    upcomingMeetings: 0,
    recentActivities: 0
  });

  useEffect(() => {
    fetchDashboardData();
    fetchCohorts();
  }, []);

  const fetchCohorts = async () => {
    try {
      setCohortsLoading(true);
      const mentorCohorts = await getMentorCohorts();
      setCohorts(mentorCohorts);
      console.log('✅ Mentor cohorts loaded:', mentorCohorts.length);
    } catch (err: any) {
      console.error('❌ Error fetching mentor cohorts:', err);
      setCohorts([]);
    } finally {
      setCohortsLoading(false);
    }
  };

  const handleViewCohort = (cohortId: string | number) => {
    router.push(`/dashboard/mentor/cohorts/${cohortId}`);
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Mock data - replace with actual API call
      const mockStudents: Student[] = [
        {
          id: 'student-1',
          name: 'Alice Johnson',
          email: 'alice.johnson@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-15T00:00:00Z',
          specialization: 'Computer Science',
          experience: '2nd Year',
          department: 'Computer Science',
          cohortId: 'cohort-1',
          progress: 75,
          lastActivity: '2024-01-20T10:30:00Z',
          currentProject: 'AI Chatbot Development',
          nextMilestone: 'Complete API Integration',
          mentorNotes: 'Making excellent progress on the backend implementation'
        },
        {
          id: 'student-2',
          name: 'Bob Smith',
          email: 'bob.smith@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-16T00:00:00Z',
          specialization: 'Data Science',
          experience: '3rd Year',
          department: 'Data Science',
          cohortId: 'cohort-1',
          progress: 60,
          lastActivity: '2024-01-19T14:20:00Z',
          currentProject: 'Machine Learning Pipeline',
          nextMilestone: 'Data Preprocessing Complete',
          mentorNotes: 'Needs help with feature engineering'
        },
        {
          id: 'student-3',
          name: 'Carol Davis',
          email: 'carol.davis@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-17T00:00:00Z',
          specialization: 'Software Engineering',
          experience: '2nd Year',
          department: 'Engineering',
          cohortId: 'cohort-1',
          progress: 90,
          lastActivity: '2024-01-21T09:15:00Z',
          currentProject: 'Mobile App Development',
          nextMilestone: 'App Store Submission',
          mentorNotes: 'Ready for final review and deployment'
        },
        {
          id: 'student-4',
          name: 'David Wilson',
          email: 'david.wilson@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-18T00:00:00Z',
          specialization: 'Machine Learning',
          experience: '4th Year',
          department: 'Computer Science',
          cohortId: 'cohort-1',
          progress: 45,
          lastActivity: '2024-01-18T16:45:00Z',
          currentProject: 'Deep Learning Research',
          nextMilestone: 'Model Training Complete',
          mentorNotes: 'Struggling with hyperparameter tuning'
        },
        {
          id: 'student-5',
          name: 'Emma Brown',
          email: 'emma.brown@student.edu',
          role: 'student',
          status: 'pending',
          joinedAt: '2024-01-19T00:00:00Z',
          specialization: 'Cybersecurity',
          experience: '1st Year',
          department: 'Computer Science',
          cohortId: 'cohort-1',
          progress: 25,
          lastActivity: '2024-01-19T11:30:00Z',
          currentProject: 'Security Assessment Tool',
          nextMilestone: 'Complete Initial Setup',
          mentorNotes: 'New student, needs orientation'
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setStudents(mockStudents);

      // Calculate stats
      const totalStudents = mockStudents.length;
      const activeStudents = mockStudents.filter(s => s.status === 'active').length;
      const pendingStudents = mockStudents.filter(s => s.status === 'pending').length;
      const averageProgress = Math.round(
        mockStudents.reduce((sum, s) => sum + (s.progress || 0), 0) / totalStudents
      );

      setStats({
        totalStudents,
        activeStudents,
        pendingStudents,
        upcomingMeetings: 3, // Mock data
        recentActivities: 8 // Mock data
      });

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatLastActivity = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInHours < 168) { // 7 days
      const days = Math.floor(diffInHours / 24);
      return `${days}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 60) return 'text-yellow-600';
    if (progress >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getProgressBgColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 60) return 'bg-yellow-500';
    if (progress >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['mentor']}>
        <ProfileCompletionGuard>
          <DashboardLayout>
          <div className="space-y-6">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-96 mb-6"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
                ))}
              </div>
              <div className="h-96 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
          </DashboardLayout>
        </ProfileCompletionGuard>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['mentor']}>
      <ProfileCompletionGuard>
        <DashboardLayout>
        <div className="space-y-6 p-6">
          {/* Page Header */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Mentor Dashboard</h1>
                  <p className="text-gray-600">Overview of your mentorship activities</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <Buttons onClick={fetchDashboardData}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh
                </Buttons>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Students */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Students</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.totalStudents}</p>
                </div>
              </div>
            </div>

            {/* Active Students */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Active Students</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.activeStudents}</p>
                </div>
              </div>
            </div>

            {/* View Students Proposals / Cohorts */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                if (cohorts.length > 0) {
                  router.push('/dashboard/mentor/cohorts');
                }
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">View Students Proposals</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {cohortsLoading ? '...' : cohorts.length}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">Cohorts</p>
                  </div>
                </div>
                {cohorts.length > 0 && (
                  <div className="text-blue-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                )}
              </div>
              {cohorts.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {cohorts.slice(0, 3).map((cohort) => (
                      <div
                        key={cohort.cohort_id || cohort.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewCohort(cohort.cohort_id || cohort.id);
                        }}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="text-sm font-medium text-gray-700 truncate max-w-[200px]">
                            {cohort.name}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {cohort.students?.length || 0} students
                        </span>
                      </div>
                    ))}
                    {cohorts.length > 3 && (
                      <div className="text-xs text-blue-600 font-medium text-center pt-2">
                        +{cohorts.length - 3} more cohort{cohorts.length - 3 > 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {!cohortsLoading && cohorts.length === 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500 text-center">No cohorts assigned</p>
                </div>
              )}
            </div>

            {/* Upcoming Meetings */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Upcoming Meetings</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.upcomingMeetings}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Students */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Recent Students</h2>
                  <p className="text-sm text-gray-600">Latest activity from your students</p>
                </div>
              </div>
              <Buttons variant="outlined" color="default" size="small">
                View All
              </Buttons>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Progress
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Current Project
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Activity
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {students.slice(0, 5).map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50">
                      {/* Student Info */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3">
                            {student.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{student.name}</div>
                            <div className="text-sm text-gray-500">{student.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
                          {student.status}
                        </span>
                      </td>

                      {/* Progress */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className={`h-2 rounded-full ${getProgressBgColor(student.progress || 0)}`}
                              style={{ width: `${student.progress || 0}%` }}
                            ></div>
                          </div>
                          <span className={`text-sm font-medium ${getProgressColor(student.progress || 0)}`}>
                            {student.progress || 0}%
                          </span>
                        </div>
                      </td>

                      {/* Current Project */}
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {student.currentProject || 'No active project'}
                        </div>
                      </td>

                      {/* Last Activity */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatLastActivity(student.lastActivity || student.joinedAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <Buttons 
                            variant="text"
                            color="default"
                            size="small"
                            title="View Details"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </Buttons>
                          <Buttons 
                            variant="text"
                            color="success"
                            size="small"
                            title="Schedule Meeting"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </Buttons>
                          <Buttons 
                            variant="text"
                            color="info"
                            size="small"
                            title="Send Message"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                          </Buttons>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        </DashboardLayout>
      </ProfileCompletionGuard>
    </ProtectedRoute>
  );
}
