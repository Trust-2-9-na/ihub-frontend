import React from 'react';

import { Buttons } from '../../buttons/index';
interface Mentor {
  id: string;
  name: string;
  email: string;
  specialization: string;
  experience: string;
  department: string;
  status: 'active' | 'inactive' | 'busy';
  assignedStudents: number;
  maxStudents: number;
  performance: {
    rating: number;
    completedSessions: number;
    totalSessions: number;
    studentSatisfaction: number;
  };
  joinedAt: string;
  lastActive: string;
}

interface MentorPerformanceModalProps {
  mentor: Mentor;
  onClose: () => void;
}

export default function MentorPerformanceModal({ 
  mentor, 
  onClose 
}: MentorPerformanceModalProps) {
  const performanceData = [
    {
      label: 'Overall Rating',
      value: mentor.performance.rating,
      max: 5,
      color: 'blue',
      description: 'Average rating from student feedback'
    },
    {
      label: 'Session Completion',
      value: mentor.performance.completedSessions,
      max: mentor.performance.totalSessions,
      color: 'green',
      description: 'Completed mentoring sessions'
    },
    {
      label: 'Student Satisfaction',
      value: mentor.performance.studentSatisfaction,
      max: 100,
      color: 'purple',
      description: 'Student satisfaction percentage'
    }
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return 'from-blue-500 to-indigo-500';
      case 'green':
        return 'from-green-500 to-emerald-500';
      case 'purple':
        return 'from-purple-500 to-pink-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <svg
        key={i}
        className={`w-5 h-5 ${
          i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'
        }`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Mentor Performance</h2>
              <p className="text-sm text-gray-600 mt-1">
                Detailed performance metrics for <span className="font-semibold">{mentor.name}</span>
              </p>
            </div>
            <Buttons onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Buttons>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 max-h-96 overflow-y-auto">
          {/* Mentor Info */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">
                  {mentor.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{mentor.name}</h3>
                <p className="text-sm text-gray-600">{mentor.specialization} • {mentor.department}</p>
                <p className="text-sm text-gray-500">{mentor.experience} experience</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">Current Status</div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  mentor.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : mentor.status === 'busy'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {mentor.status.charAt(0).toUpperCase() + mentor.status.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-gray-900">Performance Metrics</h4>
            
            {performanceData.map((metric, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium text-gray-900">{metric.label}</h5>
                  <span className="text-2xl font-bold text-gray-900">
                    {metric.value}
                    {metric.label === 'Student Satisfaction' && '%'}
                    {metric.label === 'Overall Rating' && '/5'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{metric.description}</p>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full bg-gradient-to-r ${getColorClasses(metric.color)} transition-all duration-300`}
                    style={{ 
                      width: `${(metric.value / metric.max) * 100}%` 
                    }}
                  ></div>
                </div>
                
                {/* Rating Stars for Overall Rating */}
                {metric.label === 'Overall Rating' && (
                  <div className="flex items-center mt-2">
                    <div className="flex space-x-1">
                      {getRatingStars(metric.value)}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">
                      ({metric.value.toFixed(1)} out of 5)
                    </span>
                  </div>
                )}
              </div>
            ))}

            {/* Student Assignment Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h5 className="font-medium text-gray-900 mb-3">Student Assignment</h5>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Assigned Students</div>
                  <div className="text-2xl font-bold text-gray-900">{mentor.assignedStudents}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Maximum Capacity</div>
                  <div className="text-2xl font-bold text-gray-900">{mentor.maxStudents}</div>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                  <span>Capacity Utilization</span>
                  <span>{Math.round((mentor.assignedStudents / mentor.maxStudents) * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      (mentor.assignedStudents / mentor.maxStudents) >= 0.9
                        ? 'bg-red-500'
                        : (mentor.assignedStudents / mentor.maxStudents) >= 0.7
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                    }`}
                    style={{ 
                      width: `${(mentor.assignedStudents / mentor.maxStudents) * 100}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h5 className="font-medium text-gray-900 mb-3">Timeline</h5>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Joined as Mentor</span>
                  <span className="font-medium text-gray-900">{formatDate(mentor.joinedAt)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Last Active</span>
                  <span className="font-medium text-gray-900">{formatDate(mentor.lastActive)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-end">
          <Buttons onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            Close
          </Buttons>
        </div>
      </div>
    </div>
  );
}
