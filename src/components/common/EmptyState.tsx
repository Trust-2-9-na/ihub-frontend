import React from 'react';
import { Buttons } from '../buttons/index';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'text' | 'contained' | 'outlined';
    color?: 'success' | 'error' | 'add' | 'default';
  };
  className?: string;
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className = ''
}: EmptyStateProps) {
  const defaultIcon = (
    <svg className="w-16 h-16 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
  );

  return (
    <div className={`empty-state text-center py-12 ${className}`}>
      <div className="empty-state-icon mx-auto mb-4">
        {icon || defaultIcon}
      </div>
      <h3 className="empty-state-title text-lg font-semibold text-text-primary mb-2">
        {title}
      </h3>
      {description && (
        <p className="empty-state-description text-sm text-text-secondary mb-6">
          {description}
        </p>
      )}
      {action && (
        <Buttons
          variant={action.variant || 'contained'}
          color={action.color || 'add'}
          onClick={action.onClick}
        >
          {action.label}
        </Buttons>
      )}
    </div>
  );
}
