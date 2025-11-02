import React from 'react';

interface PageLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
  background?: 'default' | 'gradient' | 'white' | 'gray';
}

export default function PageLayout({
  children,
  title,
  subtitle,
  actions,
  className = '',
  background = 'default'
}: PageLayoutProps) {
  const backgroundClasses = {
    default: 'min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50',
    gradient: 'min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50',
    white: 'min-h-screen bg-white',
    gray: 'min-h-screen bg-gray-50'
  };

  return (
    <div className={`${backgroundClasses[background]} ${className}`}>
      <div className="container mx-auto px-4 py-6">
        {/* Page Header */}
        {(title || subtitle || actions) && (
          <div className="page-header mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div className="mb-4 sm:mb-0">
                {title && (
                  <h1 className="text-page-title mb-2">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-body-large text-gray-600">
                    {subtitle}
                  </p>
                )}
              </div>
              {actions && (
                <div className="page-actions flex items-center space-x-3">
                  {actions}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Page Content */}
        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  );
}
