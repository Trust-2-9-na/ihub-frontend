/**
 * Unified Theme System
 * Centralized theme integration combining styles and theme folders
 */

// Re-export theme colors as the main theme
export { colors as theme, colors } from '../theme/colors';

// Re-export individual components for convenience
export { 
  getColor, 
  getRoleColor,
  getRoleBackgroundColor,
  getStatusColor, 
  getPriorityColor,
  getScoreColor,
  getWindowStatusColor,
  generateCSSVariables,
  componentClasses 
} from '../theme';

// Re-export design tokens for non-color values
export { designTokens } from './design-tokens';

// Export types
export type { ColorPalette, ColorPath } from '../theme/colors';
export type { DesignTokens, ComponentClasses } from './design-tokens';

// Import colors for default export
import { colors } from './components/theme/colors';

// Default export for backward compatibility
export default colors;
