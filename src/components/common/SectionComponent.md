# SectionComponent

A flexible and reusable section component that provides consistent spacing, layout, and styling for content sections throughout your application.

## Features

- **Flexible Layout**: Support for different padding, max-width, and container options
- **Unified Styling**: Integrates seamlessly with the unified design system
- **Responsive Design**: Built-in responsive behavior and container management
- **Customizable**: Extensive customization options through props
- **Semantic HTML**: Uses proper `<section>` element with optional `id` attribute

## Usage

### Basic Usage

```tsx
import { SectionComponent } from '../components';

<SectionComponent id="features" className="bg-gray-100">
  <h2 className="text-2xl font-bold mb-4">Our Features</h2>
  <CardsComponent />
</SectionComponent>
```

### With Container and Padding

```tsx
<SectionComponent 
  id="services" 
  className="bg-white" 
  container={true}
  padding="lg"
>
  <h2 className="text-2xl font-bold mb-6">Our Services</h2>
  <CardsComponent />
</SectionComponent>
```

### Centered Content with Max Width

```tsx
<SectionComponent 
  id="about" 
  className="bg-gradient-to-r from-blue-50 to-indigo-50" 
  container={true}
  padding="xl"
  centered={true}
  maxWidth="2xl"
>
  <h2 className="text-3xl font-bold mb-4 text-center">About Us</h2>
  <p className="text-lg text-gray-700 text-center">
    Content goes here...
  </p>
</SectionComponent>
```

### Using Theme Colors

```tsx
<SectionComponent 
  id="contact" 
  className="bg-primary-50" 
  container={true}
  padding="lg"
>
  <div className="text-center">
    <h2 className="text-2xl font-bold mb-4 text-primary-900">Contact Us</h2>
    <button className="btn btn-primary btn-lg">Contact Now</button>
  </div>
</SectionComponent>
```

## Props

### SectionComponentProps

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `id` | `string` | `undefined` | HTML id attribute for the section element |
| `className` | `string` | `''` | Additional CSS classes to apply |
| `children` | `React.ReactNode` | - | Content to render inside the section |
| `padding` | `'none' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Vertical padding size |
| `maxWidth` | `'none' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl' \| 'full'` | `'none'` | Maximum width constraint |
| `container` | `boolean` | `false` | Whether to apply container classes (mx-auto, px-4, etc.) |
| `centered` | `boolean` | `false` | Whether to center content with flexbox |

## Padding Options

| Value | CSS Classes | Description |
|-------|-------------|-------------|
| `none` | - | No padding |
| `sm` | `py-4` | Small padding (1rem top/bottom) |
| `md` | `py-8` | Medium padding (2rem top/bottom) |
| `lg` | `py-12` | Large padding (3rem top/bottom) |
| `xl` | `py-16` | Extra large padding (4rem top/bottom) |

## Max Width Options

| Value | CSS Classes | Description |
|-------|-------------|-------------|
| `none` | - | No max width constraint |
| `sm` | `max-w-sm` | Small max width (24rem) |
| `md` | `max-w-md` | Medium max width (28rem) |
| `lg` | `max-w-lg` | Large max width (32rem) |
| `xl` | `max-w-xl` | Extra large max width (36rem) |
| `2xl` | `max-w-2xl` | 2X large max width (42rem) |
| `full` | `max-w-full` | Full width (100%) |

## Container Behavior

When `container={true}` is set, the component applies:
- `container mx-auto px-4 sm:px-6 lg:px-8`

This provides:
- Responsive horizontal centering
- Responsive horizontal padding
- Proper spacing on different screen sizes

## Centered Content

When `centered={true}` is set, the component applies:
- `flex flex-col items-center justify-center`

This provides:
- Vertical and horizontal centering
- Flexbox column layout
- Perfect for hero sections and call-to-action areas

## Integration with Unified Styling System

The `SectionComponent` works seamlessly with:

### Theme Colors
```tsx
// Using theme colors
<SectionComponent className="bg-primary-50">
  <h2 className="text-primary-900">Title</h2>
</SectionComponent>
```

### Component Classes
```tsx
// Using unified component classes
<SectionComponent className="bg-white">
  <div className="card">
    <div className="card-body">
      <h3 className="card-title">Card Title</h3>
      <button className="btn btn-primary">Action</button>
    </div>
  </div>
</SectionComponent>
```

### CSS Variables
```tsx
// Using CSS custom properties
<SectionComponent 
  className="bg-[var(--color-background-secondary)]"
  style={{ padding: 'var(--space-8)' }}
>
  Content
</SectionComponent>
```

## Best Practices

### 1. Use Semantic IDs
```tsx
<SectionComponent id="hero-section">
  {/* Hero content */}
</SectionComponent>

<SectionComponent id="features-section">
  {/* Features content */}
</SectionComponent>
```

### 2. Combine with Container for Full-Width Backgrounds
```tsx
<SectionComponent className="bg-gray-100">
  <div className="container mx-auto px-4">
    {/* Content with proper spacing */}
  </div>
</SectionComponent>
```

### 3. Use Container Prop for Simpler Code
```tsx
<SectionComponent className="bg-gray-100" container={true}>
  {/* Content automatically gets proper spacing */}
</SectionComponent>
```

### 4. Leverage Centered for Hero Sections
```tsx
<SectionComponent 
  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white"
  container={true}
  centered={true}
  padding="xl"
>
  <h1 className="text-4xl font-bold mb-4">Welcome</h1>
  <p className="text-xl mb-8">Your journey starts here</p>
</SectionComponent>
```

## Examples

### Landing Page Sections
```tsx
// Hero Section
<SectionComponent 
  id="hero"
  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white"
  container={true}
  centered={true}
  padding="xl"
>
  <h1 className="text-5xl font-bold mb-6">Welcome to Our Platform</h1>
  <p className="text-xl mb-8 max-w-2xl text-center">
    Discover amazing features and capabilities
  </p>
  <button className="btn btn-white btn-lg">Get Started</button>
</SectionComponent>

// Features Section
<SectionComponent 
  id="features"
  className="bg-white"
  container={true}
  padding="lg"
>
  <h2 className="text-3xl font-bold text-center mb-12">Our Features</h2>
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
    {/* Feature cards */}
  </div>
</SectionComponent>

// CTA Section
<SectionComponent 
  id="cta"
  className="bg-primary-600 text-white"
  container={true}
  centered={true}
  padding="lg"
>
  <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
  <button className="btn btn-white">Contact Us</button>
</SectionComponent>
```

### Dashboard Sections
```tsx
// Stats Section
<SectionComponent 
  id="stats"
  className="bg-gray-50"
  container={true}
  padding="md"
>
  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
    {/* Stat cards */}
  </div>
</SectionComponent>

// Content Section
<SectionComponent 
  id="content"
  className="bg-white"
  container={true}
  padding="lg"
>
  <div className="flex justify-between items-center mb-6">
    <h2 className="text-xl font-semibold">Recent Activity</h2>
    <button className="btn btn-outline btn-sm">View All</button>
  </div>
  {/* Activity content */}
</SectionComponent>
```

## Migration from Other Components

### From SectionLayout
```tsx
// Before
<SectionLayout title="Features" variant="card" padding="lg">
  <CardsComponent />
</SectionLayout>

// After
<SectionComponent className="card" container={true} padding="lg">
  <h2 className="text-xl font-semibold mb-4">Features</h2>
  <CardsComponent />
</SectionComponent>
```

### From Custom Divs
```tsx
// Before
<div className="py-8 bg-gray-100">
  <div className="container mx-auto px-4">
    <h2 className="text-2xl font-bold mb-4">Features</h2>
    <CardsComponent />
  </div>
</div>

// After
<SectionComponent 
  id="features"
  className="bg-gray-100"
  container={true}
  padding="lg"
>
  <h2 className="text-2xl font-bold mb-4">Features</h2>
  <CardsComponent />
</SectionComponent>
```

---

*The SectionComponent provides a clean, consistent way to structure your page sections while maintaining flexibility and integration with your unified design system.*
