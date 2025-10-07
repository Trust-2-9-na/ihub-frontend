import React from 'react';

interface MentorDashboardProps {
  mentor: {
    name: string;
    email: string;
    specialization?: string;
  };
  stats: Array<{
    label: string;
    value: string | number;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
  }>;
  mentees: Array<{
    id: string;
    name: string;
    project: string;
    progress: number;
    lastMeeting: string;
    status: 'active' | 'completed' | 'paused';
  }>;
  upcomingMeetings: Array<{
    id: string;
    mentee: string;
    project: string;
    date: string;
    time: string;
    type: 'one-on-one' | 'group' | 'review';
  }>;
  className?: string;
}

export default function MentorDashboard({
  mentor,
  stats,
  mentees,
  upcomingMeetings,
  className = ''
}: MentorDashboardProps) {
  const getStatusBadge = (status: string) => {
    const statusMap = {
      active: 'badge-success',
      completed: 'badge-info',
      paused: 'badge-warning'
    };
    return statusMap[status as keyof typeof statusMap] || 'badge-neutral';
  };

  const getMeetingTypeIcon = (type: string) => {
    const iconMap = {
      'one-on-one': (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      group: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      review: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    };
    return iconMap[type as keyof typeof iconMap] || iconMap['one-on-one'];
  };

  return (
    <div className={`mentor-dashboard space-y-6 ${className}`}>
      {/* Welcome Section */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome, {mentor.name}!
            </h1>
            <p className="text-gray-600">
              {mentor.specialization ? `Specialization: ${mentor.specialization}` : 'Mentor Dashboard'}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {mentor.name.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="stats-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stat.value}
                </p>
                {stat.change && (
                  <p className={`text-sm font-medium ${
                    stat.changeType === 'positive' ? 'text-green-600' :
                    stat.changeType === 'negative' ? 'text-red-600' :
                    'text-gray-600'
                  }`}>
                    {stat.change}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mentees Overview */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Your Mentees</h3>
            <div className="card-actions">
              <button className="btn btn-primary btn-sm">
                View All
              </button>
            </div>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {mentees.map((mentee) => (
                <div key={mentee.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {mentee.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {mentee.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {mentee.project}
                        </p>
                      </div>
                    </div>
                    <span className={`badge ${getStatusBadge(mentee.status)}`}>
                      {mentee.status.charAt(0).toUpperCase() + mentee.status.slice(1)}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-gray-600">
                      <span>Progress</span>
                      <span>{mentee.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${mentee.progress}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500">
                      Last meeting: {mentee.lastMeeting}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upcoming Meetings */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Upcoming Meetings</h3>
            <div className="card-actions">
              <button className="btn btn-primary btn-sm">
                Schedule
              </button>
            </div>
          </div>
          <div className="card-body">
            <div className="space-y-4">
              {upcomingMeetings.map((meeting) => (
                <div key={meeting.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <div className="text-blue-600">
                      {getMeetingTypeIcon(meeting.type)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {meeting.mentee}
                    </p>
                    <p className="text-xs text-gray-500">
                      {meeting.project}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500">
                        {meeting.date} at {meeting.time}
                      </span>
                      <span className="text-xs text-blue-600 font-medium capitalize">
                        {meeting.type.replace('-', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
