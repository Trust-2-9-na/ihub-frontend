# iHub Design System

A comprehensive, unified styling system for the iHub Management System built with Tailwind CSS v3.

## 🎨 Overview

This design system provides a consistent, scalable, and maintainable approach to styling across all components in the application. It includes:

- **Design Tokens** - Centralized values for colors, typography, spacing, etc.
- **Component Styles** - Reusable styles for common UI components
- **Utility Patterns** - Common layout and interaction patterns
- **Responsive Design** - Mobile-first responsive utilities
- **Accessibility** - Built-in accessibility features

## 📁 Structure

```
src/styles/
├── index.css                 # Main entry point
├── globals.css              # Global styles and imports
├── design-system.css        # Core design system
├── design-tokens.ts         # TypeScript design tokens
├── components/              # Component-specific styles
│   ├── buttons.css
│   ├── forms.css
│   ├── cards.css
│   └── modals.css
├── utils/                   # Utility patterns
│   └── component-patterns.css
├── pagesStyles/             # Page-specific styles
└── componentStyles/         # Legacy CSS modules
```

## 🚀 Getting Started

### Import the Design System

The design system is automatically imported through `globals.css`:

```css
/* In your component */
@import '../../styles/globals.css';
```

### Using Design Tokens

```typescript
import { designTokens, getColor } from '../styles/design-tokens';

// Access colors
const primaryColor = getColor('primary.600');
const successColor = designTokens.colors.status.success;
```

### Using Component Classes

```tsx
// Buttons
<button className="btn btn-primary btn-lg">Primary Button</button>
<button className="btn btn-secondary btn-sm">Secondary Button</button>

// Forms
<div className="form-group">
  <label className="form-label">Email</label>
  <input className="form-input" type="email" />
</div>

// Cards
<div className="card">
  <div className="card-header">
    <h3 className="card-title">Card Title</h3>
  </div>
  <div className="card-body">
    <p className="card-description">Card content</p>
  </div>
</div>
```

## 🎯 Component Classes

### Buttons

| Class | Description |
|-------|-------------|
| `btn` | Base button class |
| `btn-primary` | Primary button variant |
| `btn-secondary` | Secondary button variant |
| `btn-success` | Success button variant |
| `btn-warning` | Warning button variant |
| `btn-error` | Error button variant |
| `btn-ghost` | Ghost button variant |
| `btn-outline` | Outline button variant |
| `btn-sm` | Small button size |
| `btn-md` | Medium button size |
| `btn-lg` | Large button size |
| `btn-xl` | Extra large button size |

### Forms

| Class | Description |
|-------|-------------|
| `form-group` | Form field container |
| `form-label` | Form label |
| `form-input` | Text input field |
| `form-textarea` | Textarea field |
| `form-select` | Select dropdown |
| `form-checkbox` | Checkbox input |
| `form-radio` | Radio input |
| `form-error` | Error message |
| `form-success` | Success message |
| `form-help` | Help text |

### Cards

| Class | Description |
|-------|-------------|
| `card` | Base card container |
| `card-header` | Card header section |
| `card-body` | Card body section |
| `card-footer` | Card footer section |
| `card-title` | Card title |
| `card-subtitle` | Card subtitle |
| `card-description` | Card description |
| `card-actions` | Card action buttons |
| `card-hover` | Hover effect |
| `card-interactive` | Interactive card |

### Modals

| Class | Description |
|-------|-------------|
| `modal-overlay` | Modal backdrop |
| `modal-content` | Modal container |
| `modal-header` | Modal header |
| `modal-body` | Modal body |
| `modal-footer` | Modal footer |
| `modal-title` | Modal title |
| `modal-close` | Close button |

## 🎨 Design Tokens

### Colors

```typescript
// Primary colors
designTokens.colors.primary[50]   // #EFF6FF
designTokens.colors.primary[600]  // #2563EB (brand color)
designTokens.colors.primary[900]  // #1E3A8A

// Status colors
designTokens.colors.status.success // #22C55E
designTokens.colors.status.warning // #F59E0B
designTokens.colors.status.error   // #EF4444
designTokens.colors.status.info    // #3B82F6
```

### Typography

```typescript
// Font families
designTokens.typography.fontFamily.sans // ['Inter', 'system-ui', ...]
designTokens.typography.fontFamily.mono // ['JetBrains Mono', 'Fira Code', ...]

// Font sizes
designTokens.typography.fontSize.sm  // '0.875rem'
designTokens.typography.fontSize.base // '1rem'
designTokens.typography.fontSize.lg  // '1.125rem'

// Font weights
designTokens.typography.fontWeight.medium // 500
designTokens.typography.fontWeight.semibold // 600
designTokens.typography.fontWeight.bold // 700
```

### Spacing

```typescript
designTokens.spacing[1]  // '0.25rem' (4px)
designTokens.spacing[4]  // '1rem' (16px)
designTokens.spacing[8]  // '2rem' (32px)
```

## 🎯 Utility Patterns

### Layout Patterns

```tsx
// Page layout
<div className="page-layout">
  <div className="page-container">
    <div className="page-header">
      <h1 className="page-title">Page Title</h1>
      <p className="page-subtitle">Page subtitle</p>
    </div>
  </div>
</div>

// Dashboard layout
<div className="dashboard-layout">
  <div className="dashboard-content">
    <div className="dashboard-header">
      <h2 className="dashboard-title">Dashboard</h2>
    </div>
  </div>
</div>
```

### Card Patterns

```tsx
// Stats card
<div className="stats-card">
  <div className="stats-card-header">
    <h3 className="stats-card-title">Total Users</h3>
  </div>
  <div className="stats-card-value">1,234</div>
  <div className="stats-card-change positive">+12%</div>
</div>

// Info card
<div className="info-card">
  <div className="info-card-icon">📊</div>
  <h3 className="info-card-title">Analytics</h3>
  <p className="info-card-description">View your data insights</p>
</div>
```

### Form Patterns

```tsx
// Search form
<div className="search-form">
  <input className="search-input" placeholder="Search..." />
  <button className="search-button">Search</button>
</div>

// Filter form
<div className="filter-form">
  <h3 className="filter-form-title">Filters</h3>
  <div className="filter-form-grid">
    <div className="form-group">
      <label className="form-label">Status</label>
      <select className="form-select">
        <option>All</option>
        <option>Active</option>
        <option>Inactive</option>
      </select>
    </div>
  </div>
  <div className="filter-form-actions">
    <button className="btn btn-secondary">Clear</button>
    <button className="btn btn-primary">Apply</button>
  </div>
</div>
```

## 📱 Responsive Design

The design system is built with a mobile-first approach:

```tsx
// Responsive grid
<div className="responsive-grid">
  <div className="card">Item 1</div>
  <div className="card">Item 2</div>
  <div className="card">Item 3</div>
</div>

// Responsive flex
<div className="responsive-flex-between">
  <div>Left content</div>
  <div>Right content</div>
</div>
```

## ♿ Accessibility

Built-in accessibility features:

```tsx
// Screen reader only text
<span className="sr-only">Screen reader only content</span>

// Focus visible
<button className="btn btn-primary focus-visible">Button</button>

// Skip link
<a href="#main" className="skip-link">Skip to main content</a>
```

## 🎨 Customization

### Adding New Colors

1. Update `src/theme/colors.ts`
2. Add to Tailwind config in `tailwind.config.js`
3. Update design tokens in `src/styles/design-tokens.ts`

### Adding New Components

1. Create component CSS file in `src/styles/components/`
2. Add classes to `src/styles/design-system.css`
3. Update TypeScript definitions in `src/styles/design-tokens.ts`
4. Import in `src/styles/index.css`

### Custom Animations

```css
/* Add to design-system.css */
@keyframes customAnimation {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}

.animate-custom {
  animation: customAnimation 0.3s ease-out;
}
```

## 🔧 Migration Guide

### From CSS Modules

1. Replace CSS module imports with design system classes
2. Update component class names to use design system patterns
3. Remove old CSS module files

### From Inline Styles

1. Replace inline styles with design system classes
2. Use design tokens for consistent values
3. Leverage utility patterns for common layouts

## 📚 Best Practices

1. **Use Design Tokens** - Always use design tokens for colors, spacing, etc.
2. **Follow Naming Conventions** - Use consistent naming for component classes
3. **Mobile First** - Build responsive designs with mobile-first approach
4. **Accessibility First** - Include accessibility features from the start
5. **Consistent Patterns** - Use established patterns for similar components
6. **Performance** - Only import what you need
7. **Documentation** - Document custom components and patterns

## 🐛 Troubleshooting

### Styles Not Loading

1. Check if `globals.css` is imported in your app
2. Verify Tailwind CSS is properly configured
3. Ensure component classes are spelled correctly

### CSS Conflicts

1. Check for conflicting CSS module styles
2. Use more specific selectors if needed
3. Review CSS specificity order

### TypeScript Errors

1. Update `design-tokens.ts` with new values
2. Check component class type definitions
3. Ensure proper imports

## 🤝 Contributing

1. Follow the established patterns
2. Update documentation for new features
3. Test across different screen sizes
4. Ensure accessibility compliance
5. Update TypeScript definitions

## 📄 License

This design system is part of the iHub Management System.
