/**
 * Theme Color Utilities for Input Components
 * Helper functions to easily access theme colors in components
 */

import { colors } from './colors';

// CSS Custom Properties Helper
export const getCSSVariable = (path: string): string => {
  return `var(--ihms-${path})`;
};

// Theme Color Getters
export const getThemeColors = () => ({
  // Primary colors
  primary: {
    50: colors.primary[50],
    100: colors.primary[100],
    200: colors.primary[200],
    300: colors.primary[300],
    400: colors.primary[400],
    500: colors.primary[500],
    600: colors.primary[600],
    700: colors.primary[700],
    800: colors.primary[800],
    900: colors.primary[900],
    950: colors.primary[950],
  },
  
  // Secondary colors
  secondary: {
    50: colors.secondary[50],
    100: colors.secondary[100],
    200: colors.secondary[200],
    300: colors.secondary[300],
    400: colors.secondary[400],
    500: colors.secondary[500],
    600: colors.secondary[600],
    700: colors.secondary[700],
    800: colors.secondary[800],
    900: colors.secondary[900],
    950: colors.secondary[950],
  },
  
  // Status colors
  status: {
    success: colors.status.success,
    warning: colors.status.warning,
    error: colors.status.error,
    info: colors.status.info,
    successLight: colors.status.successLight,
    warningLight: colors.status.warningLight,
    errorLight: colors.status.errorLight,
    infoLight: colors.status.infoLight,
  },
  
  // Text colors
  text: {
    brand: colors.text.brand,
    primary: colors.text.primary,
    secondary: colors.text.secondary,
    tertiary: colors.text.tertiary,
    inverse: colors.text.inverse,
    muted: colors.text.muted,
    disabled: colors.text.disabled,
    placeholder: colors.text.placeholder,
  },
  
  // Background colors
  background: {
    primary: colors.background.primary,
    secondary: colors.background.secondary,
    tertiary: colors.background.tertiary,
    inverse: colors.background.inverse,
  },
  
  // Border colors
  border: {
    primary: colors.border.primary,
    secondary: colors.border.secondary,
    tertiary: colors.border.tertiary,
    focus: colors.border.focus,
    focusLight: colors.border.focusLight,
    error: colors.border.error,
    errorLight: colors.border.errorLight,
    success: colors.border.success,
    successLight: colors.border.successLight,
  },
});

// Input-specific color helpers
export const getInputColors = () => ({
  field: {
    background: getCSSVariable('bg-primary'),
    backgroundSecondary: getCSSVariable('bg-secondary'),
    text: getCSSVariable('text-primary'),
    placeholder: getCSSVariable('text-placeholder'),
    border: getCSSVariable('border-primary'),
    borderSecondary: getCSSVariable('border-secondary'),
    borderFocus: getCSSVariable('border-focus'),
    borderFocusLight: getCSSVariable('border-focus-light'),
    borderError: getCSSVariable('border-error'),
    borderErrorLight: getCSSVariable('border-error-light'),
    borderSuccess: getCSSVariable('border-success'),
    borderSuccessLight: getCSSVariable('border-success-light'),
  },
  
  label: {
    text: getCSSVariable('text-primary'),
    required: getCSSVariable('error'),
  },
  
  status: {
    error: getCSSVariable('error'),
    success: getCSSVariable('success'),
    warning: getCSSVariable('warning'),
    info: getCSSVariable('info'),
  },
  
  message: {
    error: getCSSVariable('error'),
    errorBg: getCSSVariable('error-light'),
    success: getCSSVariable('success'),
    successBg: getCSSVariable('success-light'),
    helper: getCSSVariable('text-tertiary'),
    helperBg: getCSSVariable('bg-secondary'),
  },
  
  action: {
    default: getCSSVariable('text-tertiary'),
    hover: getCSSVariable('primary-500'),
    hoverBg: getCSSVariable('primary-50'),
  },
});

// Export the main colors object for direct access
export { colors };

// Export default theme colors
export default getThemeColors();
