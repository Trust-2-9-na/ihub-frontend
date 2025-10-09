import React from 'react';
import Card from './Card';
import styles from './ActionCard.module.css';

interface ActionCardProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
  };
  className?: string;
  onClick?: () => void;
}

export default function ActionCard({
  title,
  description,
  icon,
  action,
  className = '',
  onClick
}: ActionCardProps) {
  return (
    <Card 
      className={`${styles.actionCard} ${className}`} 
      hover={!!onClick || !!action}
      onClick={onClick}
    >
      <div className={styles.content}>
        {icon && <div className={styles.icon}>{icon}</div>}
        
        <div className={styles.textSection}>
          <h3 className={styles.title}>{title}</h3>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        
        {action && (
          <button 
            className={`${styles.actionButton} ${styles[action.variant || 'primary']}`}
            onClick={(e) => {
              e.stopPropagation();
              action.onClick();
            }}
          >
            {action.label}
          </button>
        )}
      </div>
    </Card>
  );
}
