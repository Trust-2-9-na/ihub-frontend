const { colors } = require('./src/styles/components/theme/colors.ts');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/sections/**/*.{js,ts,jsx,tsx}",
    "./src/app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary brand colors
        primary: colors.primary,
        secondary: colors.secondary,
        
        // Accent colors
        accent: colors.accent,
        
        // Status colors
        success: colors.status.success,
        warning: colors.status.warning,
        error: colors.status.error,
        info: colors.status.info,
        
        // Brand specific
        brand: colors.text.brand,
        
        // Background colors
        background: colors.background,
        
        // Text colors
        text: colors.text,
        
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
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backgroundImage: {
        'gradient-primary': colors.gradients.primary,
        'gradient-secondary': colors.gradients.secondary,
        'gradient-success': colors.gradients.success,
        'gradient-warning': colors.gradients.warning,
        'gradient-error': colors.gradients.error,
        'gradient-purple': colors.gradients.purple,
        'gradient-blue': colors.gradients.blue,
        'gradient-indigo': colors.gradients.indigo,
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-gentle': 'bounceGentle 2s infinite',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(5, 5, 5, 0.07), 0 10px 20px -2px rgba(5, 5, 5, 0.04)',
        'medium': '0 4px 25px -5px rgba(5, 5, 5, 0.1), 0 10px 10px -5px rgba(5, 5, 5, 0.04)',
        'strong': '0 10px 40px -10px rgba(5, 5, 5, 0.15), 0 2px 10px -2px rgba(5, 5, 5, 0.05)',
        'colored-orange': `0 4px 14px 0 ${colors.shadows.colored.orange}`,
        'colored-blue': `0 4px 14px 0 ${colors.shadows.colored.blue}`,
        'colored-green': `0 4px 14px 0 ${colors.shadows.colored.green}`,
        'colored-red': `0 4px 14px 0 ${colors.shadows.colored.red}`,
      },
      transitionDuration: {
        'fast': '150ms',
        'normal': '300ms',
        'slow': '500ms',
      },
      zIndex: {
        dropdown: 1000,
        sticky: 1020,
        fixed: 1030,
        modalBackdrop: 1040,
        modal: 1050,
        popover: 1060,
        tooltip: 1070,
        toast: 1080,
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}