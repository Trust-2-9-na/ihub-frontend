import React, { useState, useEffect } from 'react';

import { Buttons } from '../buttons/index';
interface ReportFilters {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'all';
  cohortFilter: string;
  mentorFilter: string;
  reportType: 'overview' | 'cohorts' | 'students' | 'projects' | 'mentors';
}

interface MentorData {
  id: string;
  name: string;
  email: string;
  specialization: string;
  department: string;
  status: 'active' | 'inactive' | 'busy';
  assignedStudents: number;
  maxStudents: number;
  performance: {
    rating: number;
    completedSessions: number;
    totalSessions: number;
    studentSatisfaction: number;
    responseTime: number; // in hours
    availability: number; // percentage
  };
  joinedAt: string;
  lastActive: string;
  cohorts: string[];
  students: {
    id: string;
    name: string;
    progress: number;
    satisfaction: number;
  }[];
  recentActivity: {
    type: 'session' | 'feedback' | 'assignment' | 'meeting';
    description: string;
    timestamp: string;
  }[];
}

interface MentorAnalyticsProps {
  filters: ReportFilters;
}

export default function MentorAnalytics({ filters }: MentorAnalyticsProps) {
  const [mentors, setMentors] = useState<MentorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'rating' | 'satisfaction' | 'students'>('rating');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    fetchMentorData();
  }, [filters]);

  const fetchMentorData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockMentors: MentorData[] = [
        {
          id: '1',
          name: 'Dr. Sarah Chen',
          email: 'sarah.chen@university.edu',
          specialization: 'Machine Learning & AI',
          department: 'Computer Science',
          status: 'active',
          assignedStudents: 5,
          maxStudents: 8,
          performance: {
            rating: 4.8,
            completedSessions: 24,
            totalSessions: 26,
            studentSatisfaction: 92,
            responseTime: 2.5,
            availability: 95
          },
          joinedAt: '2024-01-15T00:00:00Z',
          lastActive: '2024-03-12T14:30:00Z',
          cohorts: ['Computer Science 2024', 'Data Science 2024'],
          students: [
            { id: '1', name: 'Alice Johnson', progress: 85, satisfaction: 95 },
            { id: '2', name: 'Carol Davis', progress: 95, satisfaction: 96 },
            { id: '3', name: 'Frank Miller', progress: 78, satisfaction: 88 },
            { id: '4', name: 'Grace Wilson', progress: 82, satisfaction: 90 },
            { id: '5', name: 'Henry Brown', progress: 75, satisfaction: 85 }
          ],
          recentActivity: [
            { type: 'session', description: 'Completed mentoring session with Alice Johnson', timestamp: '2024-03-12T14:30:00Z' },
            { type: 'feedback', description: 'Provided feedback on Machine Learning project', timestamp: '2024-03-11T16:45:00Z' },
            { type: 'meeting', description: 'Attended cohort review meeting', timestamp: '2024-03-10T10:20:00Z' }
          ]
        },
        {
          id: '2',
          name: 'Prof. Michael Rodriguez',
          email: 'michael.rodriguez@university.edu',
          specialization: 'Software Engineering',
          department: 'Engineering',
          status: 'active',
          assignedStudents: 3,
          maxStudents: 6,
          performance: {
            rating: 4.6,
            completedSessions: 18,
            totalSessions: 20,
            studentSatisfaction: 88,
            responseTime: 4.2,
            availability: 85
          },
          joinedAt: '2024-01-20T00:00:00Z',
          lastActive: '2024-03-11T16:45:00Z',
          cohorts: ['Data Science 2024', 'Engineering 2024'],
          students: [
            { id: '6', name: 'Bob Smith', progress: 72, satisfaction: 87 },
            { id: '7', name: 'Eva Brown', progress: 78, satisfaction: 89 },
            { id: '8', name: 'Ivy Taylor', progress: 68, satisfaction: 82 }
          ],
          recentActivity: [
            { type: 'session', description: 'Conducted code review session', timestamp: '2024-03-11T16:45:00Z' },
            { type: 'assignment', description: 'Assigned new project to Eva Brown', timestamp: '2024-03-10T14:20:00Z' },
            { type: 'feedback', description: 'Reviewed software architecture proposal', timestamp: '2024-03-09T11:15:00Z' }
          ]
        },
        {
          id: '3',
          name: 'Dr. Emily Johnson',
          email: 'emily.johnson@university.edu',
          specialization: 'Data Science',
          department: 'Statistics',
          status: 'busy',
          assignedStudents: 6,
          maxStudents: 6,
          performance: {
            rating: 4.9,
            completedSessions: 30,
            totalSessions: 32,
            studentSatisfaction: 95,
            responseTime: 1.8,
            availability: 90
          },
          joinedAt: '2024-02-01T00:00:00Z',
          lastActive: '2024-03-10T11:20:00Z',
          cohorts: ['Data Science 2024'],
          students: [
            { id: '9', name: 'David Wilson', progress: 45, satisfaction: 70 },
            { id: '10', name: 'Jack Anderson', progress: 88, satisfaction: 92 },
            { id: '11', name: 'Kate Martinez', progress: 92, satisfaction: 96 },
            { id: '12', name: 'Liam Thompson', progress: 76, satisfaction: 88 },
            { id: '13', name: 'Maya Garcia', progress: 84, satisfaction: 91 },
            { id: '14', name: 'Noah Lee', progress: 79, satisfaction: 87 }
          ],
          recentActivity: [
            { type: 'session', description: 'Data analysis workshop completed', timestamp: '2024-03-10T11:20:00Z' },
            { type: 'feedback', description: 'Reviewed statistical model implementation', timestamp: '2024-03-09T15:30:00Z' },
            { type: 'meeting', description: 'Student progress review meeting', timestamp: '2024-03-08T09:45:00Z' }
          ]
        },
        {
          id: '4',
          name: 'Prof. David Kim',
          email: 'david.kim@university.edu',
          specialization: 'Cybersecurity',
          department: 'Computer Science',
          status: 'inactive',
          assignedStudents: 0,
          maxStudents: 5,
          performance: {
            rating: 4.2,
            completedSessions: 12,
            totalSessions: 15,
            studentSatisfaction: 85,
            responseTime: 6.5,
            availability: 60
          },
          joinedAt: '2024-01-10T00:00:00Z',
          lastActive: '2024-02-28T09:15:00Z',
          cohorts: ['Engineering 2024'],
          students: [],
          recentActivity: [
            { type: 'session', description: 'Last mentoring session completed', timestamp: '2024-02-28T09:15:00Z' },
            { type: 'feedback', description: 'Security audit review completed', timestamp: '2024-02-25T14:20:00Z' }
          ]
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setMentors(mockMentors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch mentor data');
      console.error('Error fetching mentor data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'busy':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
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

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <svg
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'
        }`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.922-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.783.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.784-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  const sortedMentors = [...mentors].sort((a, b) => {
    let aValue: number | string;
    let bValue: number | string;

    switch (sortBy) {
      case 'name':
        aValue = a.name;
        bValue = b.name;
        break;
      case 'rating':
        aValue = a.performance.rating;
        bValue = b.performance.rating;
        break;
      case 'satisfaction':
        aValue = a.performance.studentSatisfaction;
        bValue = b.performance.studentSatisfaction;
        break;
      case 'students':
        aValue = a.assignedStudents;
        bValue = b.assignedStudents;
        break;
      default:
        aValue = a.performance.rating;
        bValue = b.performance.rating;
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

  const mentorStats = {
    total: mentors.length,
    active: mentors.filter(m => m.status === 'active').length,
    busy: mentors.filter(m => m.status === 'busy').length,
    totalStudents: mentors.reduce((sum, m) => sum + m.assignedStudents, 0),
    averageRating: mentors.length > 0 ? mentors.reduce((sum, m) => sum + m.performance.rating, 0) / mentors.length : 0,
    averageSatisfaction: mentors.length > 0 ? mentors.reduce((sum, m) => sum + m.performance.studentSatisfaction, 0) / mentors.length : 0
  };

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
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-100 rounded-lg"></div>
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
      {/* Mentor Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Mentors</p>
              <p className="text-3xl font-bold text-blue-900">{mentorStats.total}</p>
              <p className="text-xs text-blue-600">Across all departments</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Active Mentors</p>
              <p className="text-3xl font-bold text-green-900">{mentorStats.active}</p>
              <p className="text-xs text-green-600">
                {Math.round((mentorStats.active / mentorStats.total) * 100)}% of total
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
              <p className="text-sm font-medium text-purple-600">Assigned Students</p>
              <p className="text-3xl font-bold text-purple-900">{mentorStats.totalStudents}</p>
              <p className="text-xs text-purple-600">Under mentorship</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600">Avg. Rating</p>
              <p className="text-3xl font-bold text-yellow-900">{mentorStats.averageRating.toFixed(1)}</p>
              <p className="text-xs text-yellow-600">Out of 5.0</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Mentor List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Mentor Performance</h3>
          
          {/* Sort Controls */}
          <div className="flex items-center space-x-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="rating">Sort by Rating</option>
              <option value="satisfaction">Sort by Satisfaction</option>
              <option value="students">Sort by Students</option>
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
          {sortedMentors.map((mentor) => (
            <div key={mentor.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              {/* Header */}
              <div className="flex items-start space-x-4 mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-lg">
                    {getInitials(mentor.name)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="text-lg font-semibold text-gray-900">{mentor.name}</h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(mentor.status)}`}>
                      {mentor.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{mentor.email}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>{mentor.specialization}</span>
                    <span>•</span>
                    <span>{mentor.department}</span>
                    <span>•</span>
                    <span>Joined {formatDate(mentor.joinedAt)}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1 mb-1">
                    {getRatingStars(mentor.performance.rating)}
                    <span className="text-sm font-semibold text-gray-900 ml-1">
                      {mentor.performance.rating.toFixed(1)}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {mentor.performance.studentSatisfaction}% satisfaction
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {mentor.assignedStudents}/{mentor.maxStudents}
                  </div>
                  <div className="text-xs text-gray-600">Students</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {mentor.performance.completedSessions}
                  </div>
                  <div className="text-xs text-gray-600">Sessions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {mentor.performance.responseTime}h
                  </div>
                  <div className="text-xs text-gray-600">Response Time</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">
                    {mentor.performance.availability}%
                  </div>
                  <div className="text-xs text-gray-600">Availability</div>
                </div>
              </div>

              {/* Student Progress */}
              {mentor.students.length > 0 && (
                <div className="mb-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Student Progress</h5>
                  <div className="space-y-2">
                    {mentor.students.slice(0, 3).map((student) => (
                      <div key={student.id} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{student.name}</span>
                        <div className="flex items-center space-x-4">
                          <span className="text-gray-900">{student.progress}% progress</span>
                          <span className="text-gray-500">{student.satisfaction}% satisfaction</span>
                        </div>
                      </div>
                    ))}
                    {mentor.students.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{mentor.students.length - 3} more students
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Recent Activity */}
              <div className="pt-3 border-t border-gray-200">
                <h5 className="text-sm font-medium text-gray-700 mb-2">Recent Activity</h5>
                <div className="space-y-1">
                  {mentor.recentActivity.slice(0, 2).map((activity, index) => (
                    <div key={index} className="flex items-center space-x-2 text-xs text-gray-600">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>{activity.description}</span>
                      <span className="text-gray-400">•</span>
                      <span>{formatDate(activity.timestamp)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
