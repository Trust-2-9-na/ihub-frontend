# Input Components Styles

This directory contains centralized CSS styles for all input components in the iHub Management System.

## File Structure

```
src/styles/components/
├── index.css                    # Main import file for all component styles
├── input-components.css         # Unified styles for all input components
└── README.md                   # This documentation file
```

## Input Components Styles

### Base Classes

#### Container & Layout
- `.input-container` - Main container with proper spacing
- `.input-wrapper` - Relative positioned wrapper for inputs
- `.input-wrapper-with-icon` - Wrapper with right padding for icons
- `.input-wrapper-with-controls` - Wrapper with right padding for controls

#### Labels
- `.input-label` - Base label styling with proper typography
- `.input-label-required` - Required field indicator styling

#### Input Fields
- `.input-field` - Base input field styling
- `.input-field-default` - Default state styling
- `.input-field-error` - Error state styling
- `.input-field-success` - Success state styling
- `.input-field-sm` - Small size variant
- `.input-field-md` - Medium size variant (default)
- `.input-field-lg` - Large size variant

### Specialized Input Styles

#### Phone Input
- `.phone-input-country-code` - Country code container
- `.phone-input-country-display` - Country code display styling
- `.phone-input-icon` - Phone icon container
- `.phone-input-icon-size` - Phone icon sizing
- `.phone-input-icon-error` - Error state icon
- `.phone-input-icon-default` - Default state icon

#### Number Input
- `.number-input-controls` - Control buttons container
- `.number-input-control-button` - Individual control button
- `.number-input-control-sm` - Small control button
- `.number-input-control-md` - Medium control button
- `.number-input-control-lg` - Large control button

#### TextArea Input
- `.textarea-input` - Base textarea styling
- `.textarea-character-count` - Character count container
- `.textarea-character-count-label` - Character count label
- `.textarea-character-count-value` - Character count value
- `.textarea-character-count-warning` - Warning state
- `.textarea-character-count-error` - Error state
- `.textarea-character-count-default` - Default state

#### Password Input
- `.password-input-toggle` - Toggle button container
- `.password-input-toggle-size` - Toggle button sizing
- `.password-strength-container` - Strength indicator container
- `.password-strength-bar-container` - Bar container
- `.password-strength-bar` - Strength bar background
- `.password-strength-bar-fill` - Strength bar fill
- `.password-strength-bar-weak` - Weak strength styling
- `.password-strength-bar-fair` - Fair strength styling
- `.password-strength-bar-good` - Good strength styling
- `.password-strength-bar-strong` - Strong strength styling
- `.password-strength-label` - Strength label
- `.password-strength-label-weak` - Weak label styling
- `.password-strength-label-fair` - Fair label styling
- `.password-strength-label-good` - Good label styling
- `.password-strength-label-strong` - Strong label styling

#### Select Input
- `.select-input-arrow` - Dropdown arrow container
- `.select-input-arrow-icon` - Arrow icon styling
- `.select-input-arrow-size` - Arrow icon sizing
- `.select-input-clear` - Clear button container
- `.select-input-clear-size` - Clear button sizing

### Status & Feedback

#### Status Icons
- `.input-status-icon` - Base status icon positioning
- `.input-status-icon-with-controls` - Status icon with controls
- `.input-status-icon-error` - Error state icon
- `.input-status-icon-success` - Success state icon
- `.input-status-icon-size` - Status icon sizing

#### Action Buttons
- `.input-action-button` - Base action button styling
- `.input-action-button-right` - Right positioned button
- `.input-action-button-right-with-status` - Right positioned with status
- `.input-action-button-size` - Action button sizing

#### Messages
- `.input-message-container` - Message container
- `.input-error-message` - Error message styling
- `.input-error-icon` - Error message icon
- `.input-error-text` - Error message text
- `.input-success-message` - Success message styling
- `.input-success-icon` - Success message icon
- `.input-success-text` - Success message text
- `.input-helper-text` - Helper text styling

### Utility Classes

#### Animations & Transitions
- `.input-focus-ring` - Focus ring styling
- `.input-hover-effect` - Hover effects
- `.input-transition` - Standard transition
- `.input-transition-fast` - Fast transition

#### Layout Utilities
- `.input-group` - Input group spacing
- `.input-group-tight` - Tight spacing
- `.input-group-loose` - Loose spacing
- `.input-row` - Horizontal input layout
- `.input-row-item` - Individual row item
- `.input-with-prefix` - Input with left icon
- `.input-prefix` - Left icon positioning
- `.input-with-suffix` - Input with right icon
- `.input-suffix` - Right icon positioning

#### Accessibility
- `.sr-only` - Screen reader only text

## Usage

### Import in your component files

```css
/* Import the unified input styles */
@import '../../../styles/components/input-components.css';
```

### Or import via the main design system

```css
/* Already included in design-system.css */
@import '../../../styles/design-system.css';
```

### Example Usage in Components

```tsx
// BaseInput component
<div className="input-container">
  <label className="input-label">
    Field Label
    <span className="input-label-required">*</span>
  </label>
  <div className="input-wrapper">
    <input className="input-field input-field-default" />
    <div className="input-status-icon">
      <AlertCircle className="input-status-icon-size input-status-icon-error" />
    </div>
  </div>
  <div className="input-message-container">
    <div className="input-error-message">
      <AlertCircle className="input-error-icon" />
      <span className="input-error-text">Error message</span>
    </div>
  </div>
</div>
```

## Benefits

1. **Consistency**: All input components use the same base styling
2. **Maintainability**: Centralized styles make updates easier
3. **Performance**: Reduced CSS duplication
4. **Accessibility**: Built-in accessibility features
5. **Responsive**: Mobile-first responsive design
6. **Dark Mode**: Built-in dark mode support
7. **Customization**: Easy to extend and modify

## Best Practices

1. Always use the provided utility classes instead of custom CSS
2. Follow the naming convention for consistency
3. Test across different screen sizes and themes
4. Ensure proper accessibility attributes are used
5. Use semantic HTML elements with the appropriate classes
