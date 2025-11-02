/**
 * Color Migration Utilities
 * Helper functions to migrate hardcoded colors to centralized theme colors
 */

// Common color mappings for migration
export const colorMappings = {
  // Status colors
  'text-green-600': 'text-success',
  'text-green-800': 'text-success',
  'bg-green-100': 'bg-success/10',
  'bg-green-600': 'bg-success',
  'border-green-600': 'border-success',
  'ring-green-600': 'ring-success',
  
  'text-yellow-600': 'text-warning',
  'text-yellow-800': 'text-warning',
  'bg-yellow-100': 'bg-warning/10',
  'bg-yellow-600': 'bg-warning',
  'border-yellow-600': 'border-warning',
  'ring-yellow-600': 'ring-warning',
  
  'text-red-600': 'text-error',
  'text-red-800': 'text-error',
  'bg-red-100': 'bg-error/10',
  'bg-red-600': 'bg-error',
  'border-red-600': 'border-error',
  'ring-red-600': 'ring-error',
  
  'text-blue-600': 'text-info',
  'text-blue-800': 'text-info',
  'bg-blue-100': 'bg-info/10',
  'bg-blue-600': 'bg-info',
  'border-blue-600': 'border-info',
  'ring-blue-600': 'ring-info',
  
  // Gray colors
  'text-gray-600': 'text-text-tertiary',
  'text-gray-800': 'text-text-primary',
  'text-gray-900': 'text-text-primary',
  'bg-gray-100': 'bg-background-tertiary',
  'bg-gray-200': 'bg-background-secondary',
  'bg-gray-600': 'bg-text-tertiary',
  'border-gray-200': 'border-border-primary',
  'border-gray-300': 'border-border-secondary',
  'hover:bg-gray-200': 'hover:bg-background-secondary',
  
  // Primary colors
  'text-blue-700': 'text-primary-700',
  'bg-blue-700': 'bg-primary-700',
  'border-blue-700': 'border-primary-700',
  'ring-blue-700': 'ring-primary-700',
  
  // Purple colors (for supervisor role)
  'text-purple-600': 'text-roles-supervisor',
  'text-purple-800': 'text-roles-supervisor',
  'bg-purple-100': 'bg-roles-supervisorBg',
  'bg-purple-600': 'bg-roles-supervisor',
  'border-purple-600': 'border-roles-supervisor',
  
  // Indigo colors
  'text-indigo-600': 'text-primary-600',
  'text-indigo-800': 'text-primary-800',
  'bg-indigo-100': 'bg-primary-50',
  'bg-indigo-600': 'bg-primary-600',
  'border-indigo-600': 'border-primary-600',
  
  // Orange colors (for mentor role)
  'text-orange-600': 'text-roles-mentor',
  'text-orange-800': 'text-roles-mentor',
  'bg-orange-100': 'bg-roles-mentorBg',
  'bg-orange-600': 'bg-roles-mentor',
  'border-orange-600': 'border-roles-mentor',
  
  // Emerald colors (for student role)
  'text-emerald-600': 'text-roles-student',
  'text-emerald-800': 'text-roles-student',
  'bg-emerald-100': 'bg-roles-studentBg',
  'bg-emerald-600': 'bg-roles-student',
  'border-emerald-600': 'border-roles-student',
  
  // White/Black
  'bg-white': 'bg-background-primary',
  'text-white': 'text-text-inverse',
  'text-black': 'text-text-primary',
} as const;

// Function to migrate a single color class
export const migrateColorClass = (className: string): string => {
  return colorMappings[className as keyof typeof colorMappings] || className;
};

// Function to migrate multiple color classes in a string
export const migrateColorClasses = (classString: string): string => {
  return classString
    .split(' ')
    .map(className => migrateColorClass(className))
    .join(' ');
};

// Common status color functions that should be replaced
export const statusColorFunctions = {
  getStatusColor: (status: string) => {
    switch (status) {
      case 'active':
      case 'completed':
      case 'approved':
        return 'bg-success/10 text-success';
      case 'inactive':
      case 'pending':
      case 'needs_revision':
        return 'bg-warning/10 text-warning';
      case 'graduated':
      case 'under_review':
        return 'bg-info/10 text-info';
      case 'dropped':
      case 'rejected':
      case 'disabled':
        return 'bg-error/10 text-error';
      default:
        return 'bg-background-tertiary text-text-tertiary';
    }
  },
  
  getScoreColor: (score: number) => {
    if (score >= 4) return 'text-success';
    if (score >= 3) return 'text-warning';
    return 'text-error';
  },
  
  getProgressColor: (progress: number) => {
    if (progress >= 80) return 'text-success';
    if (progress >= 60) return 'text-warning';
    return 'text-error';
  },
  
  getRoleColor: (role: string) => {
    switch (role) {
      case 'admin': return 'text-roles-admin';
      case 'supervisor': return 'text-roles-supervisor';
      case 'mentor': return 'text-roles-mentor';
      case 'student': return 'text-roles-student';
      default: return 'text-text-tertiary';
    }
  },
  
  getPriorityColor: (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-priority-urgent';
      case 'high': return 'text-priority-high';
      case 'medium': return 'text-priority-medium';
      case 'low': return 'text-priority-low';
      default: return 'text-text-tertiary';
    }
  },
};

// Function to find hardcoded color patterns in code
export const findHardcodedColors = (code: string): string[] => {
  const colorPattern = /(text-|bg-|border-|ring-)(red-|green-|blue-|yellow-|gray-|purple-|indigo-|pink-|orange-|teal-|cyan-|emerald-|lime-|amber-|violet-|fuchsia-|rose-|sky-|slate-|zinc-|neutral-|stone-)\d+/g;
  return code.match(colorPattern) || [];
};

// Function to suggest replacements for hardcoded colors
export const suggestColorReplacements = (hardcodedColors: string[]): Record<string, string> => {
  const suggestions: Record<string, string> = {};
  
  hardcodedColors.forEach(color => {
    const replacement = migrateColorClass(color);
    if (replacement !== color) {
      suggestions[color] = replacement;
    }
  });
  
  return suggestions;
};

// Common UI element color patterns
export const uiColorPatterns = {
  // Buttons
  primaryButton: 'bg-primary-700 hover:bg-primary-800 text-white',
  secondaryButton: 'bg-secondary-400 hover:bg-secondary-500 text-white',
  successButton: 'bg-success hover:bg-success/90 text-white',
  warningButton: 'bg-warning hover:bg-warning/90 text-white',
  errorButton: 'bg-error hover:bg-error/90 text-white',
  infoButton: 'bg-info hover:bg-info/90 text-white',
  outlineButton: 'border-2 border-primary-700 text-primary-700 hover:bg-primary-700 hover:text-white',
  
  // Cards
  defaultCard: 'bg-background-primary border-border-primary',
  successCard: 'bg-background-primary border-border-success',
  warningCard: 'bg-background-primary border-border-warning',
  errorCard: 'bg-background-primary border-border-error',
  infoCard: 'bg-background-primary border-border-focus',
  
  // Badges
  successBadge: 'bg-success/10 text-success border border-success/20',
  warningBadge: 'bg-warning/10 text-warning border border-warning/20',
  errorBadge: 'bg-error/10 text-error border border-error/20',
  infoBadge: 'bg-info/10 text-info border border-info/20',
  primaryBadge: 'bg-primary-50 text-primary-700 border border-primary-200',
  secondaryBadge: 'bg-secondary-50 text-secondary-700 border border-secondary-200',
  
  // Input states
  defaultInput: 'border-border-primary focus:border-border-focus focus:ring-primary-500',
  successInput: 'border-border-success focus:border-border-success focus:ring-success',
  warningInput: 'border-border-warning focus:border-border-warning focus:ring-warning',
  errorInput: 'border-border-error focus:border-border-error focus:ring-error',
} as const;
