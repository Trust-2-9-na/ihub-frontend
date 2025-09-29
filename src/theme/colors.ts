/**
 * Innovation Hub Color Palette
 * A comprehensive color system for consistent UI design
 */

export const colors = {
  // Primary Brand Colors
  primary: {
    50: '#EFF6FF',   // Very light blue
    100: '#DBEAFE',  // Light blue
    200: '#BFDBFE',  // Lighter blue
    300: '#93C5FD',  // Light blue
    400: '#60A5FA',  // Medium light blue
    500: '#3B82F6',  // Base blue
    600: '#2563EB',  // Your specified color - Main brand
    700: '#1D4ED8',  // Dark blue
    800: '#1E40AF',  // Darker blue
    900: '#1E3A8A',  // Very dark blue
    950: '#172554',  // Darkest blue
  },

  // Secondary Colors
  secondary: {
    50: '#F8FAFC',   // Very light gray
    100: '#F1F5F9',  // Light gray
    200: '#E2E8F0',  // Lighter gray
    300: '#CBD5E1',  // Light gray
    400: '#94A3B8',  // Medium light gray
    500: '#64748B',  // Base gray
    600: '#475569',  // Dark gray
    700: '#334155',  // Darker gray
    800: '#1E293B',  // Very dark gray
    900: '#0F172A',  // Darkest gray
    950: '#020617',  // Almost black
  },

  // Accent Colors
  accent: {
    purple: {
      50: '#FAF5FF',
      100: '#F3E8FF',
      200: '#E9D5FF',
      300: '#D8B4FE',
      400: '#C084FC',
      500: '#A855F7',
      600: '#9333EA',
      700: '#7C3AED',
      800: '#6B21A8',
      900: '#581C87',
    },
    green: {
      50: '#F0FDF4',
      100: '#DCFCE7',
      200: '#BBF7D0',
      300: '#86EFAC',
      400: '#4ADE80',
      500: '#22C55E',
      600: '#16A34A',
      700: '#15803D',
      800: '#166534',
      900: '#14532D',
    },
    orange: {
      50: '#FFF7ED',
      100: '#FFEDD5',
      200: '#FED7AA',
      300: '#FDBA74',
      400: '#FB923C',
      500: '#F97316',
      600: '#EA580C',
      700: '#C2410C',
      800: '#9A3412',
      900: '#7C2D12',
    },
  },

  // Status Colors
  status: {
    success: '#22C55E',    // Green-500
    warning: '#F59E0B',    // Amber-500
    error: '#EF4444',      // Red-500
    info: '#3B82F6',       // Blue-500
  },

  // Neutral Colors
  neutral: {
    white: '#FFFFFF',
    black: '#000000',
    gray: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827',
    },
  },

  // Background Colors
  background: {
    primary: '#FFFFFF',      // White
    secondary: '#F8FAFC',    // Gray-50
    tertiary: '#F1F5F9',     // Gray-100
    accent: '#D7D7DA',       // Your existing form background
    purple: '#F3E8FF',       // Light purple for page backgrounds
  },

  // Text Colors
  text: {
    primary: '#1F2937',      // Gray-800
    secondary: '#6B7280',    // Gray-500
    tertiary: '#9CA3AF',     // Gray-400
    inverse: '#FFFFFF',      // White
    brand: '#2563EB',        // Your specified brand color
  },

  // Border Colors
  border: {
    light: '#E5E7EB',        // Gray-200
    medium: '#D1D5DB',       // Gray-300
    dark: '#9CA3AF',         // Gray-400
    brand: '#2563EB',        // Your brand color
  },
} as const;

// CSS Custom Properties for easy use in CSS
export const cssVariables = {
  '--color-primary-50': colors.primary[50],
  '--color-primary-100': colors.primary[100],
  '--color-primary-200': colors.primary[200],
  '--color-primary-300': colors.primary[300],
  '--color-primary-400': colors.primary[400],
  '--color-primary-500': colors.primary[500],
  '--color-primary-600': colors.primary[600],
  '--color-primary-700': colors.primary[700],
  '--color-primary-800': colors.primary[800],
  '--color-primary-900': colors.primary[900],
  '--color-primary-950': colors.primary[950],
  
  '--color-brand': colors.text.brand,
  '--color-text-primary': colors.text.primary,
  '--color-text-secondary': colors.text.secondary,
  '--color-background-primary': colors.background.primary,
  '--color-background-secondary': colors.background.secondary,
} as const;

// Utility functions for easy color access
export const getColor = (path: string) => {
  const keys = path.split('.');
  let result: any = colors;
  
  for (const key of keys) {
    result = result[key];
    if (result === undefined) {
      console.warn(`Color path "${path}" not found`);
      return colors.primary[600]; // Fallback to brand color
    }
  }
  
  return result;
};

// Common color combinations
export const colorCombinations = {
  primary: {
    background: colors.primary[600],
    text: colors.neutral.white,
    hover: colors.primary[700],
  },
  secondary: {
    background: colors.secondary[100],
    text: colors.secondary[800],
    hover: colors.secondary[200],
  },
  success: {
    background: colors.status.success,
    text: colors.neutral.white,
    hover: colors.accent.green[600],
  },
  warning: {
    background: colors.status.warning,
    text: colors.neutral.white,
    hover: colors.accent.orange[600],
  },
  error: {
    background: colors.status.error,
    text: colors.neutral.white,
    hover: '#DC2626', // Red-600
  },
} as const;
