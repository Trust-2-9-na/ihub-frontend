import React from 'react';
import Card from './Card';
import styles from './DataCard.module.css';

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
      className={`${styles.dataCard} ${className}`} 
      hover={!!onClick}
      onClick={onClick}
    >
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h3 className={styles.title}>{title}</h3>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {icon && <div className={styles.icon}>{icon}</div>}
      </div>
      
      <div className={styles.content}>
        <div className={styles.value}>{value}</div>
        {trend && (
          <div className={`${styles.trend} ${trend.isPositive ? styles.positive : styles.negative}`}>
            {trend.isPositive ? '↗' : '↘'} {Math.abs(trend.value)}%
          </div>
        )}
      </div>
    </Card>
  );
}
