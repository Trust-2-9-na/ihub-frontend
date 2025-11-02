import React from 'react';
import Card from './Card';
import Buttons from '../../buttons/Buttons';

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
  const getActionColor = (variant?: string) => {
    switch (variant) {
      case 'primary': return 'primary';
      case 'secondary': return 'secondary';
      case 'danger': return 'error';
      default: return 'primary';
    }
  };

  return (
    <Card 
      className={`${className}`} 
      hover={!!onClick || !!action}
      onClick={onClick}
    >
      <div className="flex items-start gap-4">
        {icon && (
          <div className="flex-shrink-0 w-10 h-10 text-text-tertiary">
            {icon}
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>
          {description && (
            <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
          )}
        </div>
        
        {action && (
          <div className="flex-shrink-0">
            <Buttons
              variant="contained"
              color={getActionColor(action.variant)}
              size="small"
              onClick={(e) => {
                e?.stopPropagation();
                action.onClick();
              }}
            >
              {action.label}
            </Buttons>
          </div>
        )}
      </div>
    </Card>
  );
}
