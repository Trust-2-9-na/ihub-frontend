const { colors } = require('./src/theme/colors');

module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary brand colors
        primary: colors.primary,
        secondary: colors.secondary,
        
        // Accent colors
        accent: {
          purple: colors.accent.purple,
          green: colors.accent.green,
          orange: colors.accent.orange,
        },
        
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
      },
    },
  },
  plugins: [],
}