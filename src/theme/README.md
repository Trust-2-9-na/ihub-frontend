# Theme System Documentation

This document explains how to use the centralized color system in the iHub Management System (IHMS).

## Brand Colors

The theme system is built around these core brand colors:
- **Orange**: `#F29620` - Primary brand color
- **Blue**: `#0C1E74` - Secondary brand color  
- **White**: `#FFFFFF` - Background color
- **Black**: `#050505` - Text color

## Overview

The theme system provides a comprehensive, centralized approach to managing colors across the entire application. It includes:

- **Centralized color definitions** in `src/theme/colors.ts`
- **CSS custom properties** for consistent styling
- **Tailwind CSS integration** for utility classes
- **Helper functions** for dynamic color selection
- **TypeScript support** with full type safety

## File Structure

```
src/theme/
├── colors.ts          # Main color definitions and utilities
├── index.ts           # Theme exports and configuration
├── colors.css         # CSS custom properties
├── tailwind.ts        # Tailwind configuration
├── examples.tsx       # Usage examples
└── README.md          # This documentation
```

## Quick Start

### 1. Import Theme Functions

```typescript
import { 
  colors, 
  getColor, 
  getRoleColor, 
  getStatusColor,
  getPriorityColor 
} from '../theme';
```

### 2. Use in Components

#### Method 1: Direct Color Access
```typescript
const primaryColor = getColor('primary.600');
const successColor = getColor('status.success');
```

#### Method 2: Helper Functions
```typescript
const roleColor = getRoleColor('student');        // Returns #2563EB
const statusColor = getStatusColor('active');     // Returns #22C55E
const priorityColor = getPriorityColor('urgent'); // Returns #EF4444
```

#### Method 3: Tailwind Classes
```jsx
<div className="bg-primary-600 text-white">
  Primary colored element
</div>
```

#### Method 4: CSS Variables
```css
.my-component {
  background-color: var(--ihms-color-primary-600);
  color: var(--ihms-color-text-inverse);
}
```

## Color Categories

### Primary Colors
Blue-based color palette for main brand elements:
```typescript
colors.primary[50]   // Lightest blue
colors.primary[600]  // Main brand color
colors.primary[950]  // Darkest blue
```

### Secondary Colors
Gray/slate palette for neutral elements:
```typescript
colors.secondary[50]   // Lightest gray
colors.secondary[600]  // Main text color
colors.secondary[900]  // Darkest gray
```

### Status Colors
Colors for different states and feedback:
```typescript
colors.status.success  // #22C55E - Green
colors.status.warning  // #F59E0B - Yellow/Orange
colors.status.error    // #EF4444 - Red
colors.status.info     // #3B82F6 - Blue
```

### Role Colors
Colors specific to user roles:
```typescript
colors.roles.admin      // #DC2626 - Red
colors.roles.supervisor // #7C3AED - Purple
colors.roles.mentor     // #059669 - Green
colors.roles.student    // #2563EB - Blue
```

### Priority Colors
Colors for priority levels:
```typescript
colors.priority.urgent  // #EF4444 - Red
colors.priority.high    // #F59E0B - Orange
colors.priority.medium  // #3B82F6 - Blue
colors.priority.low     // #6B7280 - Gray
```

### Score Colors
Colors for rating/score displays:
```typescript
colors.score.excellent  // #22C55E - Green (score >= 4)
colors.score.good       // #F59E0B - Yellow (score >= 3)
colors.score.poor       // #EF4444 - Red (score < 3)
```

## Helper Functions

### getColor(path: string)
Access any color using dot notation:
```typescript
getColor('primary.600')        // #2563EB
getColor('status.success')     // #22C55E
getColor('roles.student')       // #2563EB
```

### getRoleColor(role: string)
Get color for user roles:
```typescript
getRoleColor('admin')      // #DC2626
getRoleColor('student')    // #2563EB
getRoleColor('mentor')     // #059669
getRoleColor('supervisor') // #7C3AED
```

### getStatusColor(status: string)
Get color for status indicators:
```typescript
getStatusColor('active')   // #22C55E
getStatusColor('pending')  // #F59E0B
getStatusColor('disabled') // #EF4444
```

### getPriorityColor(priority: string)
Get color for priority levels:
```typescript
getPriorityColor('urgent') // #EF4444
getPriorityColor('high')   // #F59E0B
getPriorityColor('medium') // #3B82F6
getPriorityColor('low')    // #6B7280
```

### getScoreColor(score: number)
Get color based on numeric score:
```typescript
getScoreColor(5)  // #22C55E (excellent)
getScoreColor(3)  // #F59E0B (good)
getScoreColor(1) // #EF4444 (poor)
```

## Tailwind Integration

The theme system is fully integrated with Tailwind CSS. You can use:

### Standard Tailwind Classes
```jsx
<div className="bg-primary-600 text-white">
  Primary background
</div>

<div className="text-status-success border-status-error">
  Status colors
</div>
```

### Custom Theme Classes
```jsx
<div className="bg-roles-student text-roles-student">
  Student role styling
</div>

<div className="bg-priority-urgent text-priority-urgent">
  Urgent priority
</div>
```

### Gradients
```jsx
<div className="bg-gradient-primary">
  Primary gradient
</div>

<div className="bg-gradient-success">
  Success gradient
</div>
```

## CSS Variables

All colors are available as CSS custom properties:

```css
.my-component {
  /* Primary colors */
  background-color: var(--ihms-color-primary-600);
  color: var(--ihms-color-text-inverse);
  
  /* Status colors */
  border-color: var(--ihms-color-status-success);
  
  /* Role colors */
  background-color: var(--ihms-color-roles-student);
}
```

## Best Practices

### 1. Use Semantic Color Names
```typescript
// ✅ Good - semantic meaning
getStatusColor('active')
getRoleColor('student')

// ❌ Avoid - direct color values
'#22C55E'
'#2563EB'
```

### 2. Consistent Color Usage
```typescript
// ✅ Good - consistent across components
const statusColor = getStatusColor(status);

// ❌ Avoid - hardcoded colors
const statusColor = status === 'active' ? '#22C55E' : '#EF4444';
```

### 3. Use Helper Functions
```typescript
// ✅ Good - use helper functions
const roleColor = getRoleColor(user.role);

// ❌ Avoid - manual switch statements
const roleColor = user.role === 'admin' ? '#DC2626' : '#2563EB';
```

### 4. Combine with Tailwind Classes
```jsx
// ✅ Good - combine theme functions with Tailwind
<div 
  className="p-4 rounded-lg border"
  style={{ 
    backgroundColor: getRoleColor(role) + '20',
    borderColor: getRoleColor(role)
  }}
>
  Content
</div>
```

## Migration Guide

### From Hardcoded Colors
```typescript
// Before
const color = '#3B82F6';

// After
const color = getColor('primary.600');
```

### From Switch Statements
```typescript
// Before
const getRoleColor = (role: string) => {
  switch (role) {
    case 'admin': return '#DC2626';
    case 'student': return '#2563EB';
    default: return '#6B7280';
  }
};

// After
import { getRoleColor } from '../theme';
const color = getRoleColor(role);
```

### From Tailwind Classes
```jsx
// Before
<div className="bg-blue-600 text-white">

// After (still works, but now uses theme)
<div className="bg-primary-600 text-white">
```

## Examples

See `src/theme/examples.tsx` for comprehensive usage examples including:

- Inline style usage
- CSS variable usage
- Role-based coloring
- Status-based coloring
- Priority-based coloring
- Score-based coloring
- Complex component examples
- Theme-aware button components

## Troubleshooting

### Color Not Found
If a color path doesn't exist, the system will:
1. Log a warning to the console
2. Return the primary brand color as fallback

### TypeScript Errors
Make sure to import the correct types:
```typescript
import type { ColorPalette, ColorPath } from '../theme';
```

### Tailwind Classes Not Working
Ensure your Tailwind config includes the theme colors:
```javascript
// tailwind.config.js
const { colors } = require('./src/theme/colors.ts');

module.exports = {
  theme: {
    extend: {
      colors: colors
    }
  }
};
```

## Contributing

When adding new colors:

1. Add to `src/theme/colors.ts`
2. Update CSS variables in `src/theme/colors.css`
3. Add helper functions if needed
4. Update this documentation
5. Add examples to `src/theme/examples.tsx`

## Support

For questions or issues with the theme system, please refer to the examples or contact the development team.
