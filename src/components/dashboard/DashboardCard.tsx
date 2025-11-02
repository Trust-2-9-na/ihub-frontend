import React from 'react';

interface DashboardCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  icon?: React.ReactNode;
  variant?: 'default' | 'elevated' | 'bordered' | 'gradient';
  className?: string;
  loading?: boolean;
}

export default function DashboardCard({
  title,
  subtitle,
  children,
  actions,
  icon,
  variant = 'default',
  className = '',
  loading = false
}: DashboardCardProps) {
  const variantClasses = {
    default: 'card',
    elevated: 'card card-elevated',
    bordered: 'card card-bordered',
    gradient: 'card card-gradient'
  };

  if (loading) {
    return (
      <div className={`${variantClasses[variant]} ${className}`}>
        <div className="card-body">
          <div className="animate-pulse">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${variantClasses[variant]} ${className}`}>
      {/* Card Header */}
      <div className="card-header">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {icon && (
              <div className="flex-shrink-0">
                {icon}
              </div>
            )}
            <div>
              <h3 className="card-title">{title}</h3>
              {subtitle && (
                <p className="card-subtitle">{subtitle}</p>
              )}
            </div>
          </div>
          {actions && (
            <div className="flex items-center space-x-2">
              {actions}
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="card-body">
        {children}
      </div>
    </div>
  );
}
