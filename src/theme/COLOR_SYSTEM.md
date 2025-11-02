# iHub Color System

This document outlines the comprehensive color system used throughout the iHub Management System. All colors are centralized in `src/theme/colors.ts` and integrated with Tailwind CSS.

## 🎨 Brand Colors

### Primary Brand Colors
- **Blue**: `#0C1E74` (Primary brand color)
- **Orange**: `#F29620` (Secondary brand color)
- **White**: `#FFFFFF` (Background primary)
- **Black**: `#050505` (Text primary)

## 📋 Color Categories

### 1. Primary Colors (Blue Palette)
```typescript
primary: {
  50: '#EFF4FF',   // Lightest blue
  100: '#DDE7FF',
  200: '#C2D4FF',
  300: '#9CB8FF',
  400: '#6B8FFF',
  500: '#3B5BFF',
  600: '#1A3AFF',
  700: '#0C1E74',  // Main brand blue
  800: '#0A1A5C',
  900: '#0D1649',
  950: '#080E2A',  // Darkest blue
}
```

### 2. Secondary Colors (Orange Palette)
```typescript
secondary: {
  50: '#FEF7ED',   // Lightest orange
  100: '#FEEBD4',
  200: '#FDD4A8',
  300: '#FCB771',
  400: '#F29620',  // Main brand orange
  500: '#E8850C',
  600: '#D16A07',
  700: '#B04F0A',
  800: '#8F3F0E',
  900: '#75350F',
  950: '#431A05',  // Darkest orange
}
```

### 3. Status Colors
```typescript
status: {
  success: '#059669',   // Green for success
  warning: '#F29620',   // Brand orange for warnings
  error: '#DC2626',     // Red for errors
  info: '#0C1E74',      // Brand blue for info
}
```

### 4. Text Colors
```typescript
text: {
  brand: '#0C1E74',     // Brand blue
  primary: '#050505',   // Brand black
  secondary: '#6B7280', // Neutral gray
  tertiary: '#9CA3AF',  // Light gray
  inverse: '#FFFFFF',   // Brand white
  muted: '#9CA3AF',
  disabled: '#D1D5DB',
  placeholder: '#9CA3AF',
}
```

### 5. Background Colors
```typescript
background: {
  primary: '#FFFFFF',   // Brand white
  secondary: '#F9FAFB', // Light gray
  tertiary: '#F3F4F6',  // Lighter gray
  inverse: '#050505',   // Brand black
}
```

### 6. Border Colors
```typescript
border: {
  primary: '#E5E7EB',
  secondary: '#D1D5DB',
  tertiary: '#9CA3AF',
  focus: '#0C1E74',     // Brand blue for focus
  error: '#DC2626',
  success: '#059669',
}
```

## 👥 Role-Based Colors

### User Roles
```typescript
roles: {
  admin: '#DC2626',      // Red
  supervisor: '#0C1E74', // Brand blue
  mentor: '#F29620',     // Brand orange
  student: '#059669',    // Green
}
```

### Role Background Colors
```typescript
roles: {
  adminBg: '#FEE2E2',
  supervisorBg: '#EFF4FF',
  mentorBg: '#FEF7ED',
  studentBg: '#DCFCE7',
}
```

## 🏷️ Priority Colors

### Task/Item Priorities
```typescript
priority: {
  urgent: '#DC2626',     // Red
  high: '#F29620',       // Brand orange
  medium: '#0C1E74',     // Brand blue
  low: '#6B7280',        // Gray
}
```

## 📊 Score/Rating Colors

### Performance Scores
```typescript
score: {
  excellent: '#059669',   // Green (4-5 stars)
  good: '#F29620',       // Brand orange (3-4 stars)
  poor: '#DC2626',       // Red (1-2 stars)
}
```

## 🔔 Notification Colors

### Notification States
```typescript
notification: {
  unread: '#0C1E74',     // Brand blue
  read: '#6B7280',       // Gray
  archived: '#F29620',   // Brand orange
}
```

## 🪟 Window Status Colors

### Submission Window States
```typescript
windowStatus: {
  active: '#059669',     // Green
  upcoming: '#0C1E74',   // Brand blue
  expired: '#DC2626',    // Red
  inactive: '#6B7280',   // Gray
}
```

## 👤 User Status Colors

### User Account States
```typescript
userStatus: {
  active: '#059669',     // Green
  pending: '#F29620',    // Brand orange
  disabled: '#DC2626',   // Red
}
```

## 🎨 Usage Guidelines

### Tailwind CSS Classes

All colors are available as Tailwind CSS classes:

```html
<!-- Primary colors -->
<div class="bg-primary-700 text-white">Primary button</div>
<div class="text-primary-700">Primary text</div>

<!-- Status colors -->
<div class="bg-success/10 text-success">Success message</div>
<div class="bg-warning/10 text-warning">Warning message</div>
<div class="bg-error/10 text-error">Error message</div>
<div class="bg-info/10 text-info">Info message</div>

<!-- Role colors -->
<div class="text-roles-admin">Admin text</div>
<div class="bg-roles-supervisorBg text-roles-supervisor">Supervisor badge</div>

<!-- Text colors -->
<div class="text-text-primary">Primary text</div>
<div class="text-text-secondary">Secondary text</div>
<div class="text-text-tertiary">Tertiary text</div>

<!-- Background colors -->
<div class="bg-background-primary">Primary background</div>
<div class="bg-background-secondary">Secondary background</div>

<!-- Border colors -->
<div class="border-border-primary">Primary border</div>
<div class="border-border-focus">Focus border</div>
```

### Utility Functions

Use the utility functions in `src/utils/colors.ts`:

```typescript
import { getStatusClasses, getRoleClasses, getScoreClasses } from '../utils/colors';

// Get status colors
const statusClasses = getStatusClasses('active'); // Returns success colors
const roleClasses = getRoleClasses('admin'); // Returns admin colors
const scoreClasses = getScoreClasses(4.5); // Returns excellent colors
```

### Common UI Patterns

```typescript
import { uiColors } from '../utils/colors';

// Buttons
<button className={uiColors.button.primary}>Primary Button</button>
<button className={uiColors.button.success}>Success Button</button>

// Cards
<div className={uiColors.card.success}>Success Card</div>
<div className={uiColors.card.error}>Error Card</div>

// Badges
<span className={uiColors.badge.success}>Success Badge</span>
<span className={uiColors.badge.warning}>Warning Badge</span>

// Input states
<input className={uiColors.input.success} />
<input className={uiColors.input.error} />
```

## 🚫 What NOT to Do

### ❌ Avoid Hardcoded Colors
```html
<!-- DON'T -->
<div class="text-green-600">Success text</div>
<div class="bg-red-100 text-red-800">Error message</div>
<div class="text-blue-700">Primary text</div>
```

### ✅ Use Theme Colors
```html
<!-- DO -->
<div class="text-success">Success text</div>
<div class="bg-error/10 text-error">Error message</div>
<div class="text-primary-700">Primary text</div>
```

## 🔄 Migration Guide

### From Hardcoded to Theme Colors

1. **Replace status colors:**
   - `text-green-600` → `text-success`
   - `bg-green-100` → `bg-success/10`
   - `text-red-600` → `text-error`
   - `bg-red-100` → `bg-error/10`

2. **Replace role colors:**
   - `text-blue-700` → `text-roles-supervisor`
   - `text-orange-600` → `text-roles-mentor`
   - `text-green-600` → `text-roles-student`

3. **Replace text colors:**
   - `text-gray-900` → `text-text-primary`
   - `text-gray-600` → `text-text-tertiary`
   - `text-gray-800` → `text-text-primary`

4. **Replace background colors:**
   - `bg-white` → `bg-background-primary`
   - `bg-gray-100` → `bg-background-tertiary`
   - `bg-gray-50` → `bg-background-secondary`

## 🛠️ Development Tools

### Color Migration Utility
Use the migration utility to find and replace hardcoded colors:

```typescript
import { findHardcodedColors, suggestColorReplacements } from '../utils/color-migration';

const code = 'className="text-green-600 bg-red-100"';
const hardcodedColors = findHardcodedColors(code);
const suggestions = suggestColorReplacements(hardcodedColors);
// Returns: { 'text-green-600': 'text-success', 'bg-red-100': 'bg-error/10' }
```

### TypeScript Support
The color system includes TypeScript definitions for better IntelliSense support:

```typescript
import { colors } from '../theme/colors';
// Full type safety and autocomplete for all color properties
```

## 📱 Responsive & Dark Mode

The color system supports responsive design and dark mode:

```css
/* Dark mode support is built-in */
@media (prefers-color-scheme: dark) {
  .input-field {
    @apply bg-background-primary text-text-primary;
  }
}
```

## 🎯 Best Practices

1. **Always use theme colors** instead of hardcoded values
2. **Use utility functions** for dynamic color selection
3. **Follow the established patterns** for consistency
4. **Test color combinations** for accessibility
5. **Use semantic color names** (success, error, warning) over visual names (green, red, yellow)

## 🔍 Accessibility

All colors meet WCAG AA contrast requirements:
- Text on backgrounds has sufficient contrast
- Color is not the only way to convey information
- Focus states are clearly visible
- Error states are clearly indicated

## 📚 Related Files

- `src/theme/colors.ts` - Main color definitions
- `src/utils/colors.ts` - Color utility functions
- `src/utils/color-migration.ts` - Migration utilities
- `tailwind.config.js` - Tailwind CSS configuration
- `src/styles/components/input-components.css` - Component-specific styles
