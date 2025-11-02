import React from 'react';

interface NotificationBadgeProps {
  count: number;
  maxCount?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'dot' | 'pulse';
  color?: 'red' | 'blue' | 'green' | 'yellow' | 'purple';
}

export function NotificationBadge({
  count,
  maxCount = 99,
  size = 'md',
  variant = 'default',
  color = 'red'
}: NotificationBadgeProps) {
  if (count === 0) return null;

  const displayCount = count > maxCount ? `${maxCount}+` : count.toString();

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5 min-w-[1.25rem] h-5',
    md: 'text-xs px-2 py-1 min-w-[1.5rem] h-6',
    lg: 'text-sm px-2.5 py-1 min-w-[1.75rem] h-7'
  };

  const colorClasses = {
    red: 'bg-red-500 text-white',
    blue: 'bg-blue-500 text-white',
    green: 'bg-green-500 text-white',
    yellow: 'bg-yellow-500 text-black',
    purple: 'bg-purple-500 text-white'
  };

  if (variant === 'dot') {
    const dotSizes = {
      sm: 'w-2 h-2',
      md: 'w-3 h-3',
      lg: 'w-4 h-4'
    };
    return (
      <div className={`${dotSizes[size]} ${colorClasses[color]} rounded-full`}></div>
    );
  }

  if (variant === 'pulse') {
    return (
      <span className={`inline-flex items-center justify-center font-medium rounded-full ${sizeClasses[size]} ${colorClasses[color]} animate-pulse`}>
        {displayCount}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center justify-center font-medium rounded-full ${sizeClasses[size]} ${colorClasses[color]}`}>
      {displayCount}
    </span>
  );
}
