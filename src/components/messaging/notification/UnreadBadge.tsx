import React from 'react';

interface UnreadBadgeProps {
  count: number;
  maxCount?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'dot';
}

export function UnreadBadge({
  count,
  maxCount = 99,
  size = 'md',
  variant = 'default'
}: UnreadBadgeProps) {
  if (count === 0) return null;

  const displayCount = count > maxCount ? `${maxCount}+` : count.toString();

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5 min-w-[1.25rem] h-5',
    md: 'text-xs px-2 py-1 min-w-[1.5rem] h-6',
    lg: 'text-sm px-2.5 py-1 min-w-[1.75rem] h-7'
  };

  if (variant === 'dot') {
    return (
      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
    );
  }

  return (
    <span className={`inline-flex items-center justify-center font-medium text-white bg-red-500 rounded-full ${sizeClasses[size]}`}>
      {displayCount}
    </span>
  );
}
