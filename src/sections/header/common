import React from 'react';

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
  user?: {
    name: string;
    role: string;
    avatar?: string;
  };
  actions?: React.ReactNode;
  stats?: Array<{
    label: string;
    value: string | number;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
  }>;
}

export default function DashboardHeader({
  title,
  subtitle,
  user,
  actions,
  stats
}: DashboardHeaderProps) {
  return (
    <div className="dashboard-header mb-8">
      {/* Main Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
        <div className="mb-4 lg:mb-0">
          <h1 className="text-page-title mb-2">
            {title}
          </h1>
          {subtitle && (
            <p className="text-body-large text-gray-600">
              {subtitle}
            </p>
          )}
        </div>

        {/* User Info & Actions */}
        <div className="flex items-center space-x-4">
          {user && (
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                {user.avatar ? (
                  <img
                    className="w-10 h-10 rounded-full object-cover"
                    src={user.avatar}
                    alt={user.name}
                  />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-button">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
              <div className="hidden sm:block">
                <p className="text-label">{user.name}</p>
                <p className="text-helper capitalize">{user.role}</p>
              </div>
            </div>
          )}

          {actions && (
            <div className="flex items-center space-x-3">
              {actions}
            </div>
          )}
        </div>
      </div>

      {/* Stats Row */}
      {stats && stats.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <div key={index} className="stats-card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-label text-gray-600 mb-1">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>
                {stat.change && (
                  <div className={`${
                    stat.changeType === 'positive' ? 'text-success' :
                    stat.changeType === 'negative' ? 'text-error' :
                    'text-label text-gray-600'
                  }`}>
                    {stat.change}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
