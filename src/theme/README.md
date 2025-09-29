# Innovation Hub Color System

This directory contains the comprehensive color system for the Innovation Hub application.

## Files

- `colors.ts` - Main color definitions and utilities
- `README.md` - This usage guide

## Quick Usage

### Using Tailwind Classes

Now that colors are integrated into Tailwind, you can use them directly:

```jsx
// Primary brand color (#2563EB)
<h1 className="text-4xl font-bold text-brand">Innovation Hub</h1>

// Primary color variations
<div className="bg-primary-600 text-white">Primary background</div>
<div className="text-primary-700">Primary text</div>
<div className="border-primary-500">Primary border</div>

// Status colors
<div className="bg-success text-white">Success message</div>
<div className="bg-warning text-white">Warning message</div>
<div className="bg-error text-white">Error message</div>

// Background colors
<div className="bg-background-primary">White background</div>
<div className="bg-background-secondary">Light gray background</div>
<div className="bg-background-accent">Form background</div>
```

### Using JavaScript/TypeScript

```typescript
import { colors, getColor, colorCombinations } from '../theme/colors';

// Direct color access
const brandColor = colors.text.brand; // #2563EB
const primaryColor = colors.primary[600]; // #2563EB

// Using utility function
const color = getColor('primary.600'); // #2563EB

// Pre-defined combinations
const primaryButton = colorCombinations.primary;
// { background: '#2563EB', text: '#FFFFFF', hover: '#1D4ED8' }
```

### Using CSS Custom Properties

```css
.my-element {
  color: var(--color-brand);
  background-color: var(--color-primary-600);
  border-color: var(--color-border-brand);
}
```

## Color Palette

### Primary Colors
- **50-950**: Full range from lightest to darkest
- **600**: Main brand color (#2563EB)
- **700**: Hover states
- **500**: Base color

### Status Colors
- **Success**: #22C55E (Green)
- **Warning**: #F59E0B (Amber)
- **Error**: #EF4444 (Red)
- **Info**: #3B82F6 (Blue)

### Background Colors
- **Primary**: #FFFFFF (White)
- **Secondary**: #F8FAFC (Light gray)
- **Tertiary**: #F1F5F9 (Gray-100)
- **Accent**: #D7D7DA (Form background)

## Best Practices

1. **Consistency**: Always use the defined colors instead of hardcoded values
2. **Accessibility**: Ensure sufficient contrast ratios
3. **Semantic Usage**: Use status colors appropriately (success, warning, error)
4. **Brand Identity**: Use the primary brand color (#2563EB) for main headings and CTAs

## Examples

### Headers
```jsx
<h1 className="text-4xl font-bold text-brand">Innovation Hub</h1>
<h2 className="text-2xl font-semibold text-primary-700">Section Title</h2>
```

### Buttons
```jsx
<button className="bg-brand hover:bg-primary-700 text-white px-4 py-2 rounded">
  Primary Button
</button>
```

### Form Elements
```jsx
<input className="border border-light focus:border-brand focus:ring-2 focus:ring-primary-200" />
```

### Status Messages
```jsx
<div className="bg-success text-white p-4 rounded">Success message</div>
<div className="bg-warning text-white p-4 rounded">Warning message</div>
<div className="bg-error text-white p-4 rounded">Error message</div>
```
