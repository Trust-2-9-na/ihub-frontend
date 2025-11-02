import React from 'react';
import { Card } from '../../components/ui';


interface HeaderSectionProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

export default function HeaderSection({
  title,
  subtitle,
  actions,
  className = ''
}: HeaderSectionProps) {
  return (
    <Card className={`${className}`} padding="large">
      <div className="">
        <div className="">
          <h1 className="">{title}</h1>
          {subtitle && <p className="">{subtitle}</p>}
        </div>
        
        {actions && (
          <div className="">
            {actions}
          </div>
        )}
      </div>
    </Card>
  );
}
