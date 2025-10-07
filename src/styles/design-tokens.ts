/**
 * Design System Tokens
 * TypeScript definitions for design system values
 */

export const designTokens = {
  colors: {
    primary: {
      50: '#EFF6FF',
      100: '#DBEAFE',
      200: '#BFDBFE',
      300: '#93C5FD',
      400: '#60A5FA',
      500: '#3B82F6',
      600: '#2563EB',
      700: '#1D4ED8',
      800: '#1E40AF',
      900: '#1E3A8A',
      950: '#172554',
    },
    secondary: {
      50: '#F8FAFC',
      100: '#F1F5F9',
      200: '#E2E8F0',
      300: '#CBD5E1',
      400: '#94A3B8',
      500: '#64748B',
      600: '#475569',
      700: '#334155',
      800: '#1E293B',
      900: '#0F172A',
    },
    status: {
      success: '#22C55E',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
    },
  },
  typography: {
    fontFamily: {
      sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
    },
    fontSize: {
      xs: '0.75rem',      // 12px
      sm: '0.875rem',     // 14px
      base: '1rem',       // 16px
      lg: '1.125rem',     // 18px
      xl: '1.25rem',      // 20px
      '2xl': '1.5rem',    // 24px
      '3xl': '1.875rem',  // 30px
      '4xl': '2.25rem',   // 36px
    },
    fontWeight: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      extrabold: 800,
    },
    lineHeight: {
      tight: 1.25,
      snug: 1.375,
      normal: 1.5,
      relaxed: 1.625,
      loose: 2,
    },
    // Standardized text styles for consistent typography
    textStyles: {
      // Page Title - Main page headings
      pageTitle: 'text-3xl font-bold text-gray-900 leading-tight',
      // Section Title / Card Title - Section and card headings
      sectionTitle: 'text-xl font-semibold text-gray-900 leading-tight',
      cardTitle: 'text-lg font-semibold text-gray-900 leading-tight',
      // Subhead / Label - Subsection headings and labels
      subhead: 'text-base font-medium text-gray-800 leading-snug',
      label: 'text-sm font-medium text-gray-700 leading-snug',
      // Body Text - Main content text
      body: 'text-sm text-gray-700 leading-relaxed',
      bodyLarge: 'text-base text-gray-700 leading-relaxed',
      // Small Text / Helper Text - Supporting information
      small: 'text-xs text-gray-600 leading-snug',
      helper: 'text-xs text-gray-500 leading-snug',
      // Button Text - Interactive elements
      button: 'text-sm font-medium leading-tight',
      buttonSmall: 'text-xs font-medium leading-tight',
      buttonLarge: 'text-base font-medium leading-tight',
      // Navigation / Sidebar Text - Navigation elements
      nav: 'text-sm font-medium text-gray-700 leading-snug',
      navActive: 'text-sm font-semibold text-blue-700 leading-snug',
      // Input Text / Placeholder - Form elements
      input: 'text-sm text-gray-900 leading-normal',
      placeholder: 'text-sm text-gray-400 leading-normal',
      // Status and special text
      success: 'text-sm font-medium text-green-700 leading-snug',
      warning: 'text-sm font-medium text-amber-700 leading-snug',
      error: 'text-sm font-medium text-red-700 leading-snug',
      info: 'text-sm font-medium text-blue-700 leading-snug',
    },
  },
  spacing: {
    1: '0.25rem',   // 4px
    2: '0.5rem',    // 8px
    3: '0.75rem',   // 12px
    4: '1rem',      // 16px
    5: '1.25rem',   // 20px
    6: '1.5rem',    // 24px
    8: '2rem',      // 32px
    10: '2.5rem',   // 40px
    12: '3rem',     // 48px
    16: '4rem',     // 64px
    20: '5rem',     // 80px
    24: '6rem',     // 96px
  },
  borderRadius: {
    sm: '0.25rem',   // 4px
    md: '0.375rem',  // 6px
    lg: '0.5rem',    // 8px
    xl: '0.75rem',   // 12px
    '2xl': '1rem',   // 16px
    '3xl': '1.5rem', // 24px
    full: '9999px',
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  },
  transitions: {
    fast: '150ms ease-in-out',
    normal: '300ms ease-in-out',
    slow: '500ms ease-in-out',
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
} as const;

export type DesignTokens = typeof designTokens;

// Component class mappings
export const componentClasses = {
  button: {
    base: 'btn',
    variants: {
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      success: 'btn-success',
      warning: 'btn-warning',
      error: 'btn-error',
      ghost: 'btn-ghost',
      outline: 'btn-outline',
    },
    sizes: {
      xs: 'btn-xs',
      sm: 'btn-sm',
      md: 'btn-md',
      lg: 'btn-lg',
      xl: 'btn-xl',
    },
  },
  form: {
    group: 'form-group',
    label: 'form-label',
    input: 'form-input',
    textarea: 'form-textarea',
    select: 'form-select',
    checkbox: 'form-checkbox',
    radio: 'form-radio',
    error: 'form-error',
    success: 'form-success',
    help: 'form-help',
  },
  card: {
    base: 'card',
    header: 'card-header',
    body: 'card-body',
    footer: 'card-footer',
    title: 'card-title',
    subtitle: 'card-subtitle',
    description: 'card-description',
    actions: 'card-actions',
  },
  modal: {
    overlay: 'modal-overlay',
    content: 'modal-content',
    header: 'modal-header',
    body: 'modal-body',
    footer: 'modal-footer',
    title: 'modal-title',
    close: 'modal-close',
  },
  badge: {
    base: 'badge',
    variants: {
      success: 'badge-success',
      warning: 'badge-warning',
      error: 'badge-error',
      info: 'badge-info',
      neutral: 'badge-neutral',
    },
  },
  alert: {
    base: 'alert',
    variants: {
      success: 'alert-success',
      warning: 'alert-warning',
      error: 'alert-error',
      info: 'alert-info',
    },
  },
} as const;

export type ComponentClasses = typeof componentClasses;

// Utility functions
export const getColor = (path: string): string => {
  const keys = path.split('.');
  let result: any = designTokens.colors;
  
  for (const key of keys) {
    result = result[key];
    if (result === undefined) {
      console.warn(`Color path "${path}" not found`);
      return designTokens.colors.primary[600]; // Fallback to brand color
    }
  }
  
  return result;
};

export const getSpacing = (size: keyof typeof designTokens.spacing): string => {
  return designTokens.spacing[size];
};

export const getFontSize = (size: keyof typeof designTokens.typography.fontSize): string => {
  return designTokens.typography.fontSize[size];
};

export const getShadow = (size: keyof typeof designTokens.shadows): string => {
  return designTokens.shadows[size];
};

// CSS Custom Properties generator
export const generateCSSVariables = (): string => {
  const variables: string[] = [];
  
  // Color variables
  Object.entries(designTokens.colors.primary).forEach(([key, value]) => {
    variables.push(`--color-primary-${key}: ${value};`);
  });
  
  Object.entries(designTokens.colors.secondary).forEach(([key, value]) => {
    variables.push(`--color-secondary-${key}: ${value};`);
  });
  
  Object.entries(designTokens.colors.status).forEach(([key, value]) => {
    variables.push(`--color-${key}: ${value};`);
  });
  
  // Typography variables
  variables.push(`--font-family-sans: ${designTokens.typography.fontFamily.sans.join(', ')};`);
  variables.push(`--font-family-mono: ${designTokens.typography.fontFamily.mono.join(', ')};`);
  
  // Spacing variables
  Object.entries(designTokens.spacing).forEach(([key, value]) => {
    variables.push(`--space-${key}: ${value};`);
  });
  
  // Border radius variables
  Object.entries(designTokens.borderRadius).forEach(([key, value]) => {
    variables.push(`--radius-${key}: ${value};`);
  });
  
  // Shadow variables
  Object.entries(designTokens.shadows).forEach(([key, value]) => {
    variables.push(`--shadow-${key}: ${value};`);
  });
  
  // Transition variables
  Object.entries(designTokens.transitions).forEach(([key, value]) => {
    variables.push(`--transition-${key}: ${value};`);
  });
  
  // Z-index variables
  Object.entries(designTokens.zIndex).forEach(([key, value]) => {
    variables.push(`--z-${key}: ${value};`);
  });
  
  return `:root {\n  ${variables.join('\n  ')}\n}`;
};

// Export default
export default designTokens;
