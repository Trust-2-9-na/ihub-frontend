import React, { useState, useEffect } from 'react';
import { CohortActivity } from '../../types/cohort';

import { Buttons } from '../buttons/index';
interface CohortActivitiesProps {
  cohortId: string;
}

export default function CohortActivities({ cohortId }: CohortActivitiesProps) {
  const [activities, setActivities] = useState<CohortActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchActivities();
  }, [cohortId]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockActivities: CohortActivity[] = [
        {
          id: 'activity-1',
          type: 'cohort_created',
          title: 'Cohort Created',
          description: 'Computer Science 2024 cohort was created',
          userId: 'admin-1',
          userName: 'Admin User',
          timestamp: '2024-01-01T10:00:00Z',
          metadata: {
            cohortName: 'Computer Science 2024',
            studentCount: 25
          }
        },
        {
          id: 'activity-2',
          type: 'supervisor_assigned',
          title: 'Supervisor Assigned',
          description: 'Dr. Sarah Johnson was assigned as supervisor',
          userId: 'admin-1',
          userName: 'Admin User',
          timestamp: '2024-01-02T14:30:00Z',
          metadata: {
            supervisorName: 'Dr. Sarah Johnson',
            supervisorEmail: 'sarah.johnson@university.edu'
          }
        },
        {
          id: 'activity-3',
          type: 'student_joined',
          title: 'Student Joined',
          description: 'Alice Johnson joined the cohort',
          userId: 'student-1',
          userName: 'Alice Johnson',
          timestamp: '2024-01-15T09:15:00Z',
          metadata: {
            studentEmail: 'alice.johnson@student.edu',
            specialization: 'Computer Science'
          }
        },
        {
          id: 'activity-4',
          type: 'supervisor_assigned',
          title: 'Supervisor Assigned',
          description: 'Prof. Michael Chen was assigned as supervisor',
          userId: 'admin-1',
          userName: 'Admin User',
          timestamp: '2024-01-20T11:45:00Z',
          metadata: {
            supervisorName: 'Prof. Michael Chen',
            supervisorEmail: 'michael.chen@university.edu'
          }
        },
        {
          id: 'activity-5',
          type: 'student_joined',
          title: 'Student Joined',
          description: 'Bob Smith joined the cohort',
          userId: 'student-2',
          userName: 'Bob Smith',
          timestamp: '2024-01-16T16:20:00Z',
          metadata: {
            studentEmail: 'bob.smith@student.edu',
            specialization: 'Data Science'
          }
        },
        {
          id: 'activity-6',
          type: 'cohort_updated',
          title: 'Cohort Updated',
          description: 'Cohort description was updated',
          userId: 'admin-1',
          userName: 'Admin User',
          timestamp: '2024-01-25T13:10:00Z',
          metadata: {
            field: 'description',
            oldValue: 'Basic computer science program',
            newValue: 'Advanced computer science concepts and practical applications'
          }
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      setActivities(mockActivities);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch activities');
      console.error('Error fetching activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    const iconConfig = {
      cohort_created: {
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        ),
        color: 'bg-green-100 text-green-600'
      },
      supervisor_assigned: {
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        ),
        color: 'bg-purple-100 text-purple-600'
      },
      student_joined: {
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
        ),
        color: 'bg-blue-100 text-blue-600'
      },
      cohort_updated: {
        icon: (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        ),
        color: 'bg-yellow-100 text-yellow-600'
      }
    };

    const config = iconConfig[type as keyof typeof iconConfig] || iconConfig.cohort_created;
    return { ...config };
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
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
        day: 'numeric',
        year: 'numeric'
      });
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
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
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Activities</h3>
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <Buttons variant="contained" color="add" onClick={fetchActivities}
            
          >
            Try Again
          </Buttons>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Recent Activities</h2>
          <p className="text-sm text-gray-600">Latest updates and changes</p>
        </div>
      </div>

      {activities.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Activities Yet</h3>
          <p className="text-sm text-gray-500">
            Activities will appear here as they happen.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => {
            const { icon, color } = getActivityIcon(activity.type);
            return (
              <div
                key={activity.id}
                className="flex items-start space-x-3 p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg border border-gray-200 hover:shadow-sm transition-all duration-200"
              >
                <div className={`p-2 rounded-lg ${color}`}>
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {activity.title}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {formatTimestamp(activity.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-1">
                    {activity.description}
                  </p>
                  <p className="text-xs text-gray-500">
                    by {activity.userName}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activities.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <Buttons variant="text" color="add">
            View All Activities
          </Buttons>
        </div>
      )}
    </div>
  );
}
