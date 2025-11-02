/**
 * Color Utility Functions
 * Centralized color utilities using the theme color system
 */

import { colors, getRoleColor, getStatusColor, getPriorityColor, getScoreColor } from '../theme/colors';

// Color mapping for common Tailwind classes to theme colors
export const colorMap = {
  // Status colors
  success: {
    text: 'text-success',
    bg: 'bg-success',
    bgLight: 'bg-success/10',
    border: 'border-success',
    ring: 'ring-success',
  },
  warning: {
    text: 'text-warning',
    bg: 'bg-warning',
    bgLight: 'bg-warning/10',
    border: 'border-warning',
    ring: 'ring-warning',
  },
  error: {
    text: 'text-error',
    bg: 'bg-error',
    bgLight: 'bg-error/10',
    border: 'border-error',
    ring: 'ring-error',
  },
  info: {
    text: 'text-info',
    bg: 'bg-info',
    bgLight: 'bg-info/10',
    border: 'border-info',
    ring: 'ring-info',
  },
  // Primary colors
  primary: {
    text: 'text-primary-700',
    bg: 'bg-primary-700',
    bgLight: 'bg-primary-50',
    border: 'border-primary-700',
    ring: 'ring-primary-500',
  },
  // Secondary colors
  secondary: {
    text: 'text-secondary-400',
    bg: 'bg-secondary-400',
    bgLight: 'bg-secondary-50',
    border: 'border-secondary-400',
    ring: 'ring-secondary-500',
  },
  // Text colors
  text: {
    primary: 'text-text-primary',
    secondary: 'text-text-secondary',
    tertiary: 'text-text-tertiary',
    inverse: 'text-text-inverse',
    muted: 'text-text-muted',
    disabled: 'text-text-disabled',
  },
  // Background colors
  background: {
    primary: 'bg-background-primary',
    secondary: 'bg-background-secondary',
    tertiary: 'bg-background-tertiary',
    inverse: 'bg-background-inverse',
  },
  // Border colors
  border: {
    primary: 'border-border-primary',
    secondary: 'border-border-secondary',
    tertiary: 'border-border-tertiary',
    focus: 'border-border-focus',
    error: 'border-border-error',
    success: 'border-border-success',
  },
} as const;

// Role-based color utilities
export const getRoleClasses = (role: string) => {
  const roleMap = {
    admin: {
      text: 'text-roles-admin',
      bg: 'bg-roles-admin',
      bgLight: 'bg-roles-adminBg',
      border: 'border-roles-admin',
    },
    supervisor: {
      text: 'text-roles-supervisor',
      bg: 'bg-roles-supervisor',
      bgLight: 'bg-roles-supervisorBg',
      border: 'border-roles-supervisor',
    },
    mentor: {
      text: 'text-roles-mentor',
      bg: 'bg-roles-mentor',
      bgLight: 'bg-roles-mentorBg',
      border: 'border-roles-mentor',
    },
    student: {
      text: 'text-roles-student',
      bg: 'bg-roles-student',
      bgLight: 'bg-roles-studentBg',
      border: 'border-roles-student',
    },
  };
  
  return roleMap[role as keyof typeof roleMap] || roleMap.student;
};

// Priority-based color utilities
export const getPriorityClasses = (priority: string) => {
  const priorityMap = {
    urgent: {
      text: 'text-priority-urgent',
      bg: 'bg-priority-urgent',
      bgLight: 'bg-priority-urgentBg',
      border: 'border-priority-urgent',
    },
    high: {
      text: 'text-priority-high',
      bg: 'bg-priority-high',
      bgLight: 'bg-priority-highBg',
      border: 'border-priority-high',
    },
    medium: {
      text: 'text-priority-medium',
      bg: 'bg-priority-medium',
      bgLight: 'bg-priority-mediumBg',
      border: 'border-priority-medium',
    },
    low: {
      text: 'text-priority-low',
      bg: 'bg-priority-low',
      bgLight: 'bg-priority-lowBg',
      border: 'border-priority-low',
    },
  };
  
  return priorityMap[priority as keyof typeof priorityMap] || priorityMap.low;
};

// Status-based color utilities
export const getStatusClasses = (status: string) => {
  const statusMap = {
    active: colorMap.success,
    inactive: colorMap.warning,
    pending: colorMap.warning,
    completed: colorMap.success,
    approved: colorMap.success,
    rejected: colorMap.error,
    needs_revision: colorMap.warning,
    under_review: colorMap.info,
    graduated: colorMap.info,
    dropped: colorMap.error,
    disabled: colorMap.error,
  };
  
  return statusMap[status as keyof typeof statusMap] || colorMap.info;
};

// Score-based color utilities
export const getScoreClasses = (score: number) => {
  if (score >= 4) return colorMap.success;
  if (score >= 3) return colorMap.warning;
  return colorMap.error;
};

// Window status color utilities
export const getWindowStatusClasses = (status: string) => {
  const windowStatusMap = {
    active: colorMap.success,
    upcoming: colorMap.info,
    expired: colorMap.error,
    inactive: colorMap.warning,
  };
  
  return windowStatusMap[status as keyof typeof windowStatusMap] || colorMap.info;
};

// User status color utilities
export const getUserStatusClasses = (status: string) => {
  const userStatusMap = {
    active: colorMap.success,
    pending: colorMap.warning,
    disabled: colorMap.error,
  };
  
  return userStatusMap[status as keyof typeof userStatusMap] || colorMap.info;
};

// Notification status color utilities
export const getNotificationStatusClasses = (status: string) => {
  const notificationStatusMap = {
    unread: colorMap.info,
    read: colorMap.text.tertiary,
    archived: colorMap.warning,
  };
  
  return notificationStatusMap[status as keyof typeof notificationStatusMap] || colorMap.text.tertiary;
};

// Common color combinations for UI elements
export const uiColors = {
  // Buttons
  button: {
    primary: 'bg-primary-700 hover:bg-primary-800 text-white',
    secondary: 'bg-secondary-400 hover:bg-secondary-500 text-white',
    success: 'bg-success hover:bg-success/90 text-white',
    warning: 'bg-warning hover:bg-warning/90 text-white',
    error: 'bg-error hover:bg-error/90 text-white',
    info: 'bg-info hover:bg-info/90 text-white',
    outline: 'border-2 border-primary-700 text-primary-700 hover:bg-primary-700 hover:text-white',
  },
  // Cards
  card: {
    default: 'bg-background-primary border-border-primary',
    success: 'bg-background-primary border-border-success',
    warning: 'bg-background-primary border-border-warning',
    error: 'bg-background-primary border-border-error',
    info: 'bg-background-primary border-border-focus',
  },
  // Badges
  badge: {
    success: 'bg-success/10 text-success border border-success/20',
    warning: 'bg-warning/10 text-warning border border-warning/20',
    error: 'bg-error/10 text-error border border-error/20',
    info: 'bg-info/10 text-info border border-info/20',
    primary: 'bg-primary-50 text-primary-700 border border-primary-200',
    secondary: 'bg-secondary-50 text-secondary-700 border border-secondary-200',
  },
  // Input states
  input: {
    default: 'border-border-primary focus:border-border-focus focus:ring-primary-500',
    success: 'border-border-success focus:border-border-success focus:ring-success',
    warning: 'border-border-warning focus:border-border-warning focus:ring-warning',
    error: 'border-border-error focus:border-border-error focus:ring-error',
  },
} as const;

// Utility function to get color classes based on type and value
export const getColorClasses = (type: 'role' | 'status' | 'priority' | 'score' | 'windowStatus' | 'userStatus' | 'notificationStatus', value: string | number) => {
  switch (type) {
    case 'role':
      return getRoleClasses(value as string);
    case 'status':
      return getStatusClasses(value as string);
    case 'priority':
      return getPriorityClasses(value as string);
    case 'score':
      return getScoreClasses(value as number);
    case 'windowStatus':
      return getWindowStatusClasses(value as string);
    case 'userStatus':
      return getUserStatusClasses(value as string);
    case 'notificationStatus':
      return getNotificationStatusClasses(value as string);
    default:
      return colorMap.info;
  }
};

// Export the original color functions for backward compatibility
export { getRoleColor, getStatusColor, getPriorityColor, getScoreColor } from '../styles/components/theme/colors';
