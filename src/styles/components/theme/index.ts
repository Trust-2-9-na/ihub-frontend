/**
 * Theme System Index
 * Centralized theme exports for easy imports across the application
 */

// Export all color definitions and utilities
export {
  colors,
  getColor,
  getRoleColor,
  getRoleBackgroundColor,
  getStatusColor,
  getPriorityColor,
  getScoreColor,
  getWindowStatusColor,
  type ColorPalette,
  type ColorPath,
} from './colors';

// Export input-specific color utilities
export {
  getCSSVariable,
  getThemeColors,
  getInputColors,
} from './input-colors';

// Import colors for use in this file
import { colors } from './colors';

// Re-export design tokens for compatibility (non-color tokens only)
export { designTokens, componentClasses } from '../../design-tokens';

// Theme configuration
export const themeConfig = {
  // CSS custom properties prefix
  cssPrefix: '--ihms',
  
  // Default color mode
  defaultMode: 'light',
  
  // Color modes
  modes: {
    light: 'light',
    dark: 'dark',
  },
  
  // Breakpoints
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
  
  // Animation durations
  durations: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  
  // Easing functions
  easings: {
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  },
} as const;

// CSS Variables generator
export const generateCSSVariables = (): string => {
  const variables: string[] = [];
  
  // Helper function to convert camelCase to kebab-case
  const toKebabCase = (str: string): string => {
    return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  };
  
  // Helper function to generate CSS variables recursively
  const generateVariables = (obj: any, prefix: string = '') => {
    Object.entries(obj).forEach(([key, value]) => {
      const variableName = `${themeConfig.cssPrefix}-${prefix}${toKebabCase(key)}`;
      
      if (typeof value === 'object' && value !== null) {
        generateVariables(value, `${prefix}${toKebabCase(key)}-`);
      } else {
        variables.push(`  ${variableName}: ${value};`);
      }
    });
  };
  
  // Generate color variables
  generateVariables(colors, 'color-');
  
  // Generate theme config variables
  generateVariables(themeConfig, 'theme-');
  
  return `:root {\n${variables.join('\n')}\n}`;
};

// Utility function to get CSS variable
export const getCSSVariable = (path: string): string => {
  const variableName = `var(--${themeConfig.cssPrefix}-${path})`;
  return variableName;
};

// Default export
export default {
  colors,
  themeConfig,
  generateCSSVariables,
  getCSSVariable,
};
