import React from 'react';

interface SectionLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
  variant?: 'default' | 'card' | 'bordered' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export default function SectionLayout({
  children,
  title,
  subtitle,
  actions,
  className = '',
  variant = 'default',
  padding = 'md'
}: SectionLayoutProps) {
  const variantClasses = {
    default: '',
    card: 'card',
    bordered: 'border border-gray-200 rounded-xl',
    elevated: 'card card-elevated'
  };

  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  return (
    <div className={`section-layout space-y-6 ${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}>
      {/* Section Header */}
      {(title || subtitle || actions) && (
        <div className="section-header flex items-center justify-between">
          <div className="section-title-container">
            {title && (
              <h2 className="section-title text-xl font-semibold text-gray-900 mb-1">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="section-subtitle text-sm text-gray-600">
                {subtitle}
              </p>
            )}
          </div>
          {actions && (
            <div className="section-actions flex items-center space-x-3">
              {actions}
            </div>
          )}
        </div>
      )}

      {/* Section Content */}
      <div className="section-content">
        {children}
      </div>
    </div>
  );
}
