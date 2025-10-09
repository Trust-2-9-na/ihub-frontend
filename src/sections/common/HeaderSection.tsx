import React from 'react';
import { Card } from '../../components/ui';
import styles from './HeaderSection.module.css';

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
    <Card className={`${styles.headerSection} ${className}`} padding="large">
      <div className={styles.content}>
        <div className={styles.textSection}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        
        {actions && (
          <div className={styles.actions}>
            {actions}
          </div>
        )}
      </div>
    </Card>
  );
}
