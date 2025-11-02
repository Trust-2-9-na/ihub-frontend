import React from 'react';

interface SectionComponentProps {
  id?: string;
  className?: string;
  children: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  maxWidth?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  container?: boolean;
  centered?: boolean;
}

export default function SectionComponent({
  id,
  className = '',
  children,
  padding = 'md',
  maxWidth = 'none',
  container = false,
  centered = false
}: SectionComponentProps) {
  
  // Padding classes
  const paddingClasses = {
    none: '',
    sm: 'py-4',
    md: 'py-8',
    lg: 'py-12',
    xl: 'py-16'
  };

  // Max width classes
  const maxWidthClasses = {
    none: '',
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    full: 'max-w-full'
  };

  // Container classes
  const containerClasses = container ? 'container mx-auto px-4 sm:px-6 lg:px-8' : '';
  
  // Centered classes
  const centeredClasses = centered ? 'flex flex-col items-center justify-center' : '';

  // Build final className
  const finalClassName = [
    'section-component',
    paddingClasses[padding],
    maxWidthClasses[maxWidth],
    containerClasses,
    centeredClasses,
    className
  ].filter(Boolean).join(' ');

  return (
    <section 
      id={id} 
      className={finalClassName}
    >
      {children}
    </section>
  );
}

// Named export for convenience
export { SectionComponent };
