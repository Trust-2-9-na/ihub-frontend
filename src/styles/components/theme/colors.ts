/**
 * Comprehensive Color System
 * Centralized color definitions for the iHub Management System
 * Brand Colors: Orange (#F29620), Blue (#0C1E74), White (#FFFFFF), Black (#050505)
 */

export const colors = {
  // Primary brand colors (Blue palette)
  primary: {
    50: '#EFF4FF',
    100: '#DDE7FF',
    200: '#C2D4FF',
    300: '#9CB8FF',
    400: '#6B8FFF',
    500: '#3B5BFF',
    600: '#1A3AFF',
    700: '#0C1E74',  // Main brand blue
    800: '#0A1A5C',
    900: '#0D1649',
    950: '#080E2A',
  },


  // Secondary colors (Orange palette)
  secondary : {
    50: '#FEF7ED',
    100: '#FEEBD4',
    200: '#FDD4A8',
    300: '#FCB771',
    400: '#F29620',  // Main brand orange
    500: '#E8850C',
    600: '#D16A07',
    700: '#B04F0A',
    800: '#8F3F0E',
    900: '#75350F',
    950: '#431A05',
  },

  // Accent colors (derived from brand colors)
  accent: {
    orange: '#F29620',    // Brand orange
    blue: '#0C1E74',      // Brand blue
    purple: '#6B46C1',    // Complementary purple
    green: '#059669',     // Success green
    pink: '#DB2777',      // Accent pink
    indigo: '#4F46E5',    // Accent indigo
    teal: '#0D9488',      // Accent teal
    cyan: '#0891B2',      // Accent cyan
    lime: '#65A30D',      // Accent lime
    emerald: '#10B981',   // Accent emerald
  },

  // Status colors (using brand colors as base)
  status: {
    success: '#059669',   // Green for success
    warning: '#F29620',   // Brand orange for warnings
    error: '#DC2626',     // Red for errors
    info: '#0C1E74',      // Brand blue for info
    // Extended status colors
    successLight: '#DCFCE7',
    successDark: '#16A34A',
    warningLight: '#FEF3C7',
    warningDark: '#D97706',
    errorLight: '#FEE2E2',
    errorDark: '#B91C1C',
    infoLight: '#EFF4FF',
    infoDark: '#0A1A5C',
  },

  
  
  // Text colors (using brand colors)
  text: {
    brand: '#0C1E74',     // Brand blue
    primary: '#050505',   // Brand black
    secondary: '#6B7280', // Neutral gray
    tertiary: '#9CA3AF',  // Light gray
    inverse: '#FFFFFF',   // Brand white
    muted: '#9CA3AF',
    disabled: '#D1D5DB',
    placeholder: '#9CA3AF',
  },




  // Background colors (using brand colors)
  background: {
    primary: '#FFFFFF',   // Brand white
    secondary: '#F9FAFB', // Light gray
    tertiary: '#F3F4F6',  // Lighter gray
    inverse: '#050505',   // Brand black
    overlay: 'rgba(5, 5, 5, 0.5)',
    overlayLight: 'rgba(5, 5, 5, 0.1)',
    overlayDark: 'rgba(5, 5, 5, 0.8)',
  },




  // Border colors (using brand colors)
  border: {
    primary: '#E5E7EB',
    secondary: '#D1D5DB',
    tertiary: '#9CA3AF',
    focus: '#0C1E74',     // Brand blue for focus
    focusLight: 'rgba(12, 30, 116, 0.1)',
    error: '#DC2626',
    errorLight: 'rgba(220, 38, 38, 0.1)',
    success: '#059669',
    successLight: 'rgba(5, 150, 105, 0.1)',
  },




  // Role-specific colors (using brand colors)
  roles: {
    admin: '#DC2626',      // Red
    supervisor: '#0C1E74',  // Brand blue
    mentor: '#F29620',     // Brand orange
    student: '#059669',    // Green
    // Role background colors
    adminBg: '#FEE2E2',
    supervisorBg: '#EFF4FF',
    mentorBg: '#FEF7ED',
    studentBg: '#DCFCE7',
  },




  // Priority colors (using brand colors)
  priority: {
    urgent: '#DC2626',     // Red
    high: '#F29620',       // Brand orange
    medium: '#0C1E74',     // Brand blue
    low: '#6B7280',        // Gray
    // Priority background colors
    urgentBg: '#FEE2E2',
    highBg: '#FEF7ED',
    mediumBg: '#EFF4FF',
    lowBg: '#F3F4F6',
  },




  // Score/rating colors (using brand colors)
  score: {
    excellent: '#059669',   // Green
    good: '#F29620',       // Brand orange
    poor: '#DC2626',       // Red
    // Score background colors
    excellentBg: '#DCFCE7',
    goodBg: '#FEF7ED',
    poorBg: '#FEE2E2',
  },




  // Notification colors (using brand colors)
  notification: {
    unread: '#0C1E74',     // Brand blue
    read: '#6B7280',       // Gray
    archived: '#F29620',   // Brand orange
    // Notification background colors
    unreadBg: '#EFF4FF',
    readBg: '#F3F4F6',
    archivedBg: '#FEF7ED',
  },




  // Window status colors (using brand colors)
  windowStatus: {
    active: '#059669',     // Green
    upcoming: '#0C1E74',   // Brand blue
    expired: '#DC2626',    // Red
    inactive: '#6B7280',   // Gray
    // Window status background colors
    activeBg: '#DCFCE7',
    upcomingBg: '#EFF4FF',
    expiredBg: '#FEE2E2',
    inactiveBg: '#F3F4F6',
  },




  // User status colors (using brand colors)
  userStatus: {
    active: '#059669',     // Green
    pending: '#F29620',    // Brand orange
    disabled: '#DC2626',   // Red
    // User status background colors
    activeBg: '#DCFCE7',
    pendingBg: '#FEF7ED',
    disabledBg: '#FEE2E2',
  },




  // Google brand colors
  google: {
    blue: '#4285F4',
    green: '#34A853',
    yellow: '#FBBC05',
    red: '#EA4335',
    background: '#141621',
  },

  // Gradient colors (using brand colors)
  gradients: {
    primary: 'linear-gradient(135deg, #F29620 0%, #E8850C 100%)',
    secondary: 'linear-gradient(135deg, #0C1E74 0%, #0A1A5C 100%)',
    success: 'linear-gradient(135deg, #059669 0%, #16A34A 100%)',
    warning: 'linear-gradient(135deg, #F29620 0%, #D97706 100%)',
    error: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
    purple: 'linear-gradient(135deg, #6B46C1 0%, #5B21B6 100%)',
    blue: 'linear-gradient(135deg, #0C1E74 0%, #1A3AFF 100%)',
    indigo: 'linear-gradient(135deg, #4F46E5 0%, #3730A3 100%)',
    brand: 'linear-gradient(135deg, #F29620 0%, #0C1E74 100%)', // Brand gradient
  },

  // Shadow colors
  shadows: {
    light: 'rgba(5, 5, 5, 0.05)',
    medium: 'rgba(5, 5, 5, 0.1)',
    dark: 'rgba(5, 5, 5, 0.15)',
    colored: {
      orange: 'rgba(242, 150, 32, 0.1)',
      blue: 'rgba(12, 30, 116, 0.1)',
      green: 'rgba(5, 150, 105, 0.1)',
      red: 'rgba(220, 38, 38, 0.1)',
    },
  },

  // Special colors
  special: {
    transparent: 'transparent',
    current: 'currentColor',
    inherit: 'inherit',
  },
} as const;

// Color utility functions
export const getColor = (path: string): string => {
  const keys = path.split('.');
  let result: any = colors;
  
  for (const key of keys) {
    result = result[key];
    if (result === undefined) {
      console.warn(`Color path "${path}" not found`);
      return colors.primary[700]; // Fallback to primary color
    }
  }
  
  return result;
};

// Helper functions for common color patterns
export const getRoleColor = (role: string): string => {
  const roleColors: Record<string, string> = {
    admin: colors.roles.admin,
    supervisor: colors.roles.supervisor,
    mentor: colors.roles.mentor,
    student: colors.roles.student,
  };
  return roleColors[role] || colors.secondary[500];
};

export const getRoleBackgroundColor = (role: string): string => {
  const roleBgColors: Record<string, string> = {
    admin: colors.roles.adminBg,
    supervisor: colors.roles.supervisorBg,
    mentor: colors.roles.mentorBg,
    student: colors.roles.studentBg,
  };
  return roleBgColors[role] || colors.background.secondary;
};

export const getStatusColor = (status: string): string => {
  const statusColors: Record<string, string> = {
    active: colors.userStatus.active,
    pending: colors.userStatus.pending,
    disabled: colors.userStatus.disabled,
    success: colors.status.success,
    warning: colors.status.warning,
    error: colors.status.error,
    info: colors.status.info,
  };
  return statusColors[status] || colors.secondary[500];
};

export const getPriorityColor = (priority: string): string => {
  const priorityColors: Record<string, string> = {
    urgent: colors.priority.urgent,
    high: colors.priority.high,
    medium: colors.priority.medium,
    low: colors.priority.low,
  };
  return priorityColors[priority] || colors.secondary[500];
};

export const getScoreColor = (score: number): string => {
  if (score >= 4) return colors.score.excellent;
  if (score >= 3) return colors.score.good;
  return colors.score.poor;
};

export const getWindowStatusColor = (status: string): string => {
  const statusColors: Record<string, string> = {
    active: colors.windowStatus.active,
    upcoming: colors.windowStatus.upcoming,
    expired: colors.windowStatus.expired,
    inactive: colors.windowStatus.inactive,
  };
  return statusColors[status] || colors.secondary[500];
};

// Export types
export type ColorPalette = typeof colors;
export type ColorPath = string; // e.g., 'primary.500', 'status.success'

export default colors;
