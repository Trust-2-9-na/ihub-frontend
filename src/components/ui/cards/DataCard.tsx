import React from 'react';
import Card from './Card';

interface DataCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  onClick?: () => void;
}

export default function DataCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  className = '',
  onClick
}: DataCardProps) {
  return (
    <Card 
      className={`${className}`} 
      hover={!!onClick}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-text-secondary truncate">{title}</h3>
          {subtitle && <p className="text-xs text-text-tertiary mt-1">{subtitle}</p>}
        </div>
        {icon && <div className="flex-shrink-0 ml-3 text-text-tertiary">{icon}</div>}
      </div>
      
      <div className="flex items-end justify-between">
        <div className="text-2xl font-bold text-text-primary">{value}</div>
        {trend && (
          <div className={`flex items-center text-sm font-medium ${
            trend.isPositive 
              ? 'text-success' 
              : 'text-error'
          }`}>
            <span className="mr-1">
              {trend.isPositive ? '↗' : '↘'}
            </span>
            {Math.abs(trend.value)}%
          </div>
        )}
      </div>
    </Card>
  );
}
