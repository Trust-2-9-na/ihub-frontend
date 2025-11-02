import React from 'react';

interface UnreadCountProps {
  count: number;
  maxCount?: number;
  showZero?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function UnreadCount({
  count,
  maxCount = 99,
  showZero = false,
  size = 'md',
  className = ''
}: UnreadCountProps) {
  if (count === 0 && !showZero) return null;

  const displayCount = count > maxCount ? `${maxCount}+` : count.toString();

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5 min-w-[1.25rem] h-5',
    md: 'text-xs px-2 py-1 min-w-[1.5rem] h-6',
    lg: 'text-sm px-2.5 py-1 min-w-[1.75rem] h-7'
  };

  return (
    <span className={`inline-flex items-center justify-center font-medium text-white bg-red-500 rounded-full ${sizeClasses[size]} ${className}`}>
      {displayCount}
    </span>
  );
}
