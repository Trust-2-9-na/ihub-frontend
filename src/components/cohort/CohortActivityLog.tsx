import React from 'react';
import { Activity, User, Calendar, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

import { Buttons } from '../buttons';

interface CohortActivityLogProps {
  activities: any[];
  loading: boolean;
}

export default function CohortActivityLog({ activities, loading }: CohortActivityLogProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'supervisor_assigned':
        return <User size={16} className="text-blue-600" />;
      case 'supervisor_removed':
        return <User size={16} className="text-red-600" />;
      case 'student_joined':
        return <CheckCircle size={16} className="text-green-600" />;
      case 'student_left':
        return <XCircle size={16} className="text-red-600" />;
      case 'cohort_created':
        return <CheckCircle size={16} className="text-blue-600" />;
      case 'cohort_updated':
        return <AlertCircle size={16} className="text-yellow-600" />;
      default:
        return <Activity size={16} className="text-gray-600" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'supervisor_assigned':
        return 'bg-blue-50 border-blue-200';
      case 'supervisor_removed':
        return 'bg-red-50 border-red-200';
      case 'student_joined':
        return 'bg-green-50 border-green-200';
      case 'student_left':
        return 'bg-red-50 border-red-200';
      case 'cohort_created':
        return 'bg-blue-50 border-blue-200';
      case 'cohort_updated':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatRelativeTime = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 2592000) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days !== 1 ? 's' : ''} ago`;
    } else {
      return formatDate(dateString);
    }
  };

  return (
    <div className="space-y-6">
      {/* Activity Summary */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-indigo-100">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Activity size={20} className="mr-2 text-indigo-600" />
            Activity Summary
          </h3>
          <p className="text-sm text-gray-600 mt-1">Recent activity and changes in this cohort</p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600">Total Activities</p>
                  <p className="text-2xl font-bold text-blue-900">{activities.length}</p>
                </div>
                <Activity className="text-blue-500" size={24} />
              </div>
            </div>
            
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">Student Joins</p>
                  <p className="text-2xl font-bold text-green-900">
                    {activities.filter(a => a.type === 'student_joined').length}
                  </p>
                </div>
                <CheckCircle className="text-green-500" size={24} />
              </div>
            </div>
            
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600">Supervisor Changes</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {activities.filter(a => a.type.includes('supervisor')).length}
                  </p>
                </div>
                <User className="text-purple-500" size={24} />
              </div>
            </div>
            
            <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600">Recent Activity</p>
                  <p className="text-2xl font-bold text-orange-900">
                    {activities.filter(a => {
                      const activityDate = new Date(a.timestamp);
                      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
                      return activityDate > oneDayAgo;
                    }).length}
                  </p>
                </div>
                <Clock className="text-orange-500" size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Calendar size={20} className="mr-2 text-gray-600" />
            Activity Timeline
          </h3>
          <p className="text-sm text-gray-600 mt-1">Chronological log of all cohort activities</p>
        </div>

        <div className="p-6">
          {activities.length === 0 ? (
            <div className="text-center py-8">
              <Activity size={48} className="mx-auto text-gray-400 mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No Activity</h4>
              <p className="text-gray-500">This cohort doesn't have any recorded activity yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity, index) => (
                <div
                  key={activity.id}
                  className={`flex items-start space-x-4 p-4 rounded-lg border transition-all duration-200 hover:shadow-sm ${getActivityColor(activity.type)}`}
                >
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-gray-900">{activity.title}</h4>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">{formatRelativeTime(activity.timestamp)}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{formatDate(activity.timestamp)}</span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                    
                    <div className="flex items-center space-x-4 mt-2">
                      <div className="flex items-center space-x-1">
                        <User size={12} className="text-gray-400" />
                        <span className="text-xs text-gray-500">by {activity.user}</span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Clock size={12} className="text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {new Date(activity.timestamp).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Activity Filters (Future Enhancement) */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <AlertCircle size={20} className="mr-2 text-gray-600" />
            Activity Filters
          </h3>
          <p className="text-sm text-gray-600 mt-1">Filter activities by type and date range</p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Activity Type</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <option value="">All Activities</option>
                <option value="student_joined">Student Joined</option>
                <option value="student_left">Student Left</option>
                <option value="supervisor_assigned">Supervisor Assigned</option>
                <option value="supervisor_removed">Supervisor Removed</option>
                <option value="cohort_created">Cohort Created</option>
                <option value="cohort_updated">Cohort Updated</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <input
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          <div className="mt-4 flex justify-end">
            <Buttons variant="contained" color="add">
              Apply Filters
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
