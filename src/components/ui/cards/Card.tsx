import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'small' | 'medium' | 'large';
  hover?: boolean;
  onClick?: () => void;
}

export default function Card({
  children,
  className = '',
  variant = 'default',
  padding = 'medium',
  hover = false,
  onClick
}: CardProps) {
  // Base card classes
  const baseClasses = [
    'bg-background-primary rounded-xl transition-all duration-200 border',
    'sm:rounded-xl' // Responsive border radius
  ];

  // Variant classes
  const variantClasses = {
    default: 'border-border-primary shadow-soft',
    elevated: 'border-border-primary shadow-lg',
    outlined: 'border-2 border-border-primary shadow-none'
  };

  // Padding classes
  const paddingClasses = {
    none: 'p-0',
    small: 'p-3',
    medium: 'p-6 sm:p-4',
    large: 'p-8 sm:p-6'
  };

  // Interactive classes
  const interactiveClasses = [
    hover ? 'hover:-translate-y-0.5 hover:shadow-xl' : '',
    onClick ? 'cursor-pointer hover:border-primary-300' : ''
  ].filter(Boolean);

  const cardClasses = [
    ...baseClasses,
    variantClasses[variant],
    paddingClasses[padding],
    ...interactiveClasses,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={cardClasses} onClick={onClick}>
      {children}
    </div>
  );
}
