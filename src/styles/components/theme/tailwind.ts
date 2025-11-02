/**
 * Tailwind Theme Configuration
 * Extends Tailwind CSS with our custom color system
 */

import { colors } from './colors';

export const tailwindTheme = {
  extend: {
    colors: {
      // Primary colors
      primary: colors.primary,
      
      // Secondary colors
      secondary: colors.secondary,
      
      // Accent colors
      accent: colors.accent,
      
      // Status colors
      success: colors.status.success,
      warning: colors.status.warning,
      error: colors.status.error,
      info: colors.status.info,
      
      // Text colors
      text: colors.text,
      
      // Background colors
      background: colors.background,
      
      // Border colors
      border: colors.border,
      
      // Role colors
      roles: colors.roles,
      
      // Priority colors
      priority: colors.priority,
      
      // Score colors
      score: colors.score,
      
      // Notification colors
      notification: colors.notification,
      
      // Window status colors
      'window-status': colors.windowStatus,
      
      // User status colors
      'user-status': colors.userStatus,
      
      // Google brand colors
      google: colors.google,
      
      // Shadow colors
      shadows: colors.shadows,
    },
    
    // Custom gradients
    backgroundImage: {
      'gradient-primary': colors.gradients.primary,
      'gradient-secondary': colors.gradients.secondary,
      'gradient-success': colors.gradients.success,
      'gradient-warning': colors.gradients.warning,
      'gradient-error': colors.gradients.error,
      'gradient-purple': colors.gradients.purple,
      'gradient-blue': colors.gradients.blue,
      'gradient-indigo': colors.gradients.indigo,
      'gradient-brand': colors.gradients.brand, // Brand gradient
    },
    
    // Custom box shadows
    boxShadow: {
      'colored-orange': `0 4px 14px 0 ${colors.shadows.colored.orange}`,
      'colored-blue': `0 4px 14px 0 ${colors.shadows.colored.blue}`,
      'colored-green': `0 4px 14px 0 ${colors.shadows.colored.green}`,
      'colored-red': `0 4px 14px 0 ${colors.shadows.colored.red}`,
    },
    
    // Custom animations
    animation: {
      'fade-in': 'fadeIn 0.3s ease-in-out',
      'slide-up': 'slideUp 0.3s ease-out',
      'slide-down': 'slideDown 0.3s ease-out',
      'scale-in': 'scaleIn 0.2s ease-out',
    },
    
    // Custom keyframes
    keyframes: {
      fadeIn: {
        '0%': { opacity: '0' },
        '100%': { opacity: '1' },
      },
      slideUp: {
        '0%': { transform: 'translateY(10px)', opacity: '0' },
        '100%': { transform: 'translateY(0)', opacity: '1' },
      },
      slideDown: {
        '0%': { transform: 'translateY(-10px)', opacity: '0' },
        '100%': { transform: 'translateY(0)', opacity: '1' },
      },
      scaleIn: {
        '0%': { transform: 'scale(0.95)', opacity: '0' },
        '100%': { transform: 'scale(1)', opacity: '1' },
      },
    },
  },
};

export default tailwindTheme;
