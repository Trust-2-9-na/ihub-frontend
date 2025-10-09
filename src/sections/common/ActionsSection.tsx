import React from 'react';
import { ActionCard } from '../../components/ui';
import styles from './ActionsSection.module.css';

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
    <div className={`${styles.actionsSection} ${className}`}>
      {title && <h2 className={styles.title}>{title}</h2>}
      
      <div className={`${styles.grid} ${styles[`grid-${columns}`]}`}>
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
