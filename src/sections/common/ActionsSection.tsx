import React from 'react';
import { ActionCard } from '../../components/ui';


interface ActionItem {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

interface ActionsSectionProps {
  title?: string;
  actions: ActionItem[];
  className?: string;
  columns?: 2 | 3 | 4;
}

export default function ActionsSection({
  title,
  actions,
  className = '',
  columns = 3
}: ActionsSectionProps) {
  return (
    <div className={`${className}`}>
      {title && <h2 className="text-xl font-semibold text-text-primary mb-4">{title}</h2>}
      
      <div className={`grid gap-4 ${columns === 2 ? 'grid-cols-1 md:grid-cols-2' : columns === 3 ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
        {actions.map((action, index) => (
          <ActionCard
            key={index}
            title={action.title}
            description={action.description}
            icon={action.icon}
            action={{
              label: 'Open',
              onClick: action.onClick,
              variant: action.variant || 'primary'
            }}
          />
        ))}
      </div>
    </div>
  );
}
