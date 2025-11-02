import React from 'react';

interface GridLayoutProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  responsive?: boolean;
}

export default function GridLayout({
  children,
  columns = 3,
  gap = 'md',
  className = '',
  responsive = true
}: GridLayoutProps) {
  const gapClasses = {
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8',
    xl: 'gap-10'
  };

  const getGridClasses = () => {
    if (!responsive) {
      return `grid grid-cols-${columns} ${gapClasses[gap]}`;
    }

    // Responsive grid classes
    const responsiveClasses = {
      1: 'grid grid-cols-1',
      2: 'grid grid-cols-1 sm:grid-cols-2',
      3: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
      5: 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
      6: 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6'
    };

    return `${responsiveClasses[columns]} ${gapClasses[gap]}`;
  };

  return (
    <div className={`grid-layout ${getGridClasses()} ${className}`}>
      {children}
    </div>
  );
}
