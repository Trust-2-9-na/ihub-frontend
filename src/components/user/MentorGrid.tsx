import React from 'react';
import { Buttons } from '../buttons/index';
import { 
  Users, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Star,
  Calendar,
  TrendingUp
} from 'lucide-react';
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

interface MentorGridProps {
  mentors: Mentor[];
  loading: boolean;
  onAssignStudents: (mentor: Mentor) => void;
  onViewPerformance: (mentor: Mentor) => void;
}

export default function MentorGrid({ 
  mentors, 
  loading, 
  onAssignStudents, 
  onViewPerformance 
}: MentorGridProps) {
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle size={16} />;
      case 'busy':
        return <Clock size={16} />;
      case 'inactive':
        return <XCircle size={16} />;
      default:
        return <Clock size={16} />;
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

  const getCapacityColor = (assigned: number, max: number) => {
    const percentage = (assigned / max) * 100;
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 70) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-8 text-center">
          <div className="inline-flex items-center">
            <div className="animate-spin rounded-full h-5 w-5 border-4 border-blue-500 border-t-transparent mr-2"></div>
            <span className="text-gray-600">Loading mentors...</span>
          </div>
        </div>
      </div>
    );
  }

  if (mentors.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-8 text-center">
          <Users size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No mentors found</h3>
          <p className="text-gray-500">Try adjusting your search criteria or filters.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Mentors</h3>
        <p className="text-sm text-gray-500 mt-1">Manage mentors and their assignments</p>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mentor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialization</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Students</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {mentors.map((mentor) => (
              <tr key={mentor.id} className="hover:bg-gray-50">
                {/* Mentor */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center">
                        <span className="text-sm font-bold text-white">
                          {getInitials(mentor.name)}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{mentor.name}</div>
                      <div className="text-sm text-gray-500">{mentor.email}</div>
                    </div>
                  </div>
                </td>

                {/* Specialization */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{mentor.specialization}</div>
                  <div className="text-sm text-gray-500">{mentor.experience}</div>
                </td>

                {/* Department */}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {mentor.department}
                </td>

                {/* Students */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {mentor.assignedStudents} / {mentor.maxStudents}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        (mentor.assignedStudents / mentor.maxStudents) >= 0.9
                          ? 'bg-red-500'
                          : (mentor.assignedStudents / mentor.maxStudents) >= 0.7
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${(mentor.assignedStudents / mentor.maxStudents) * 100}%` }}
                    ></div>
                  </div>
                </td>

                {/* Performance */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className="text-sm font-semibold text-gray-900 flex items-center">
                        <Star size={14} className="text-yellow-500 mr-1" />
                        {mentor.performance.rating}
                      </div>
                      <div className="text-xs text-gray-500">Rating</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-semibold text-gray-900 flex items-center">
                        <TrendingUp size={14} className="text-green-500 mr-1" />
                        {mentor.performance.studentSatisfaction}%
                      </div>
                      <div className="text-xs text-gray-500">Satisfaction</div>
                    </div>
                  </div>
                </td>

                {/* Status */}
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(mentor.status)}`}>
                    {getStatusIcon(mentor.status)}
                    <span className="ml-1 capitalize">{mentor.status}</span>
                  </span>
                </td>

                {/* Actions */}
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end space-x-2">
                    <Buttons
                      onClick={() => onAssignStudents(mentor)}
                      disabled={mentor.status === 'inactive'}
                      className="text-blue-600 hover:text-blue-900 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Users size={16} />
                    </Buttons>
                    <Buttons
                      onClick={() => onViewPerformance(mentor)}
                      className="text-green-600 hover:text-green-900"
                    >
                      <TrendingUp size={16} />
                    </Buttons>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
