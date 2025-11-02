// Card Components (Centralized)
export * from './cards';

// Modal Components (Centralized)
export * from './modals';

// Feature-based Components
export * from './cohort';
export * from './user';
export * from './proposal';
export * from './mentor';
export * from './notification';
export * from './messaging';
export * from './supervisor';
export * from './submission-window';

// Layout Components
export { default as PageLayout } from './layout/PageLayout';
export { default as SectionLayout } from './layout/SectionLayout';
export { default as SectionComponent } from './common/SectionComponent';
export { default as GridLayout } from './layout/GridLayout';

// Dashboard Components
export { default as DashboardHeader } from './dashboard/DashboardHeader';
export { default as DashboardCard } from './dashboard/DashboardCard';
export { default as StatsOverview } from './dashboard/StatsOverview';

// Common Components
export { default as EmptyState } from './common/EmptyState';
export { default as LoadingState } from './common/LoadingState';
export { default as StatusBadge } from './common/StatusBadge';
export { default as LoadingSpinner } from './common/LoadingSpinner';
export { default as Toast } from './common/Toast';
export { default as SectionSkeleton, HeaderSkeleton, StatsSkeleton, TableSkeleton, CardsSkeleton, ContentSkeleton } from './common/SectionSkeleton';
