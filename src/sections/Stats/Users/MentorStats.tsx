import React from 'react';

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

interface MentorStatsProps {
  mentors: Mentor[];
}

export default function MentorStats({ mentors }: MentorStatsProps) {
  const totalMentors = mentors.length;
  const activeMentors = mentors.filter(m => m.status === 'active').length;
  const busyMentors = mentors.filter(m => m.status === 'busy').length;
  const totalAssignedStudents = mentors.reduce((sum, mentor) => sum + mentor.assignedStudents, 0);
  const totalCapacity = mentors.reduce((sum, mentor) => sum + mentor.maxStudents, 0);
  const averageRating = mentors.length > 0 
    ? mentors.reduce((sum, mentor) => sum + mentor.performance.rating, 0) / mentors.length 
    : 0;
  const averageSatisfaction = mentors.length > 0
    ? mentors.reduce((sum, mentor) => sum + mentor.performance.studentSatisfaction, 0) / mentors.length
    : 0;

  const stats = [
    {
      label: 'Total Mentors',
      value: totalMentors.toString(),
      change: '+2 this month',
      changeType: 'positive' as const,
      icon: (
        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      ),
      color: 'blue'
    },
    {
      label: 'Active Mentors',
      value: activeMentors.toString(),
      change: `${Math.round((activeMentors / totalMentors) * 100)}% of total`,
      changeType: 'neutral' as const,
      icon: (
        <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'green'
    },
    {
      label: 'Assigned Students',
      value: totalAssignedStudents.toString(),
      change: `${Math.round((totalAssignedStudents / totalCapacity) * 100)}% capacity`,
      changeType: 'neutral' as const,
      icon: (
        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      color: 'purple'
    },
    {
      label: 'Average Rating',
      value: averageRating.toFixed(1),
      change: `${averageSatisfaction.toFixed(0)}% satisfaction`,
      changeType: 'positive' as const,
      icon: (
        <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      ),
      color: 'yellow'
    }
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return 'from-blue-50 to-indigo-50 border-blue-200';
      case 'green':
        return 'from-green-50 to-emerald-50 border-green-200';
      case 'purple':
        return 'from-purple-50 to-pink-50 border-purple-200';
      case 'yellow':
        return 'from-yellow-50 to-orange-50 border-yellow-200';
      default:
        return 'from-gray-50 to-gray-100 border-gray-200';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <div
          key={index}
          className={`bg-gradient-to-r ${getColorClasses(stat.color)} rounded-xl p-6 border shadow-sm`}
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</p>
              <div className="flex items-center">
                <span className={`text-sm font-medium ${
                  stat.changeType === 'positive' 
                    ? 'text-green-600' 
                    : stat.changeType === 'negative' 
                    ? 'text-red-600' 
                    : 'text-gray-600'
                }`}>
                  {stat.change}
                </span>
              </div>
            </div>
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm">
                {stat.icon}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
