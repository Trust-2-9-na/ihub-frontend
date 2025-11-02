import React from 'react';

interface LoadingStateProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function LoadingState({
  message = 'Loading...',
  size = 'md',
  className = ''
}: LoadingStateProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  return (
    <div className={`loading-state flex items-center justify-center py-8 ${className}`}>
      <div className="text-center">
        <div className={`loading-spinner ${sizeClasses[size]} mx-auto mb-4`}></div>
        <p className="text-sm text-text-secondary">{message}</p>
      </div>
    </div>
  );
}
