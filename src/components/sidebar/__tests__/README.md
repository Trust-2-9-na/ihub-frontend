# Responsive Sidebar Component

A fully responsive sidebar component that displays role-based navigation options for the IHMS frontend application.

## Features

- **Role-Based Navigation**: Shows only relevant options based on user role
- **Responsive Design**: Adapts to mobile and desktop screen sizes
- **Mobile Overlay**: Full-screen overlay on mobile devices
- **Smooth Animations**: Smooth slide-in/out transitions
- **User Information**: Displays current user details at the bottom
- **Active State**: Highlights current page in navigation
- **Accessibility**: Proper ARIA labels and keyboard navigation

## Component Props

```tsx
interface SidebarProps {
  isOpen?: boolean;        // Controls sidebar visibility (default: true)
  onClose?: () => void;    // Callback for closing sidebar (mobile)
}
```

## Role-Based Navigation

### Student Role
- **Home** - Student dashboard (`/dashboard/student`)
- **Projects** - Project management (`/projects`)
- **Profile** - User profile (`/profile`)
- **Settings** - User settings (`/settings`)

### Mentor Role
- **Cohorts** - Mentor dashboard (`/dashboard/mentor`)
- **Reports** - Reporting dashboard (`/reports`)
- **Profile** - User profile (`/profile`)
- **Settings** - User settings (`/settings`)

### Supervisor Role
- **Overview** - Supervisor dashboard (`/dashboard/supervisor`)
- **Manage Mentors** - Mentor management (`/manage-mentors`)
- **Profile** - User profile (`/profile`)
- **Settings** - User settings (`/settings`)

### Admin Role
- **Admin Panel** - Admin dashboard (`/dashboard/admin`)
- **User Management** - User management (`/admin/users`)
- **Profile** - User profile (`/profile`)
- **Settings** - User settings (`/settings`)

## Responsive Behavior

### Desktop (≥769px)
- Sidebar is always visible
- Fixed width of 16rem (256px)
- No overlay or close button
- Positioned as part of the main layout

### Mobile (<769px)
- Sidebar slides in from the left
- Full-screen overlay when open
- Close button in header
- Can be toggled via navbar menu button
- Automatically closes when navigation link is clicked

## Usage Examples

### Basic Usage
```tsx
import Sidebar from '../components/sidebar/Sidebar';

function DashboardLayout() {
  return (
    <div>
      <Sidebar />
      <main>Content</main>
    </div>
  );
}
```

### With Mobile Toggle
```tsx
import { useState } from 'react';
import Sidebar from '../components/sidebar/Sidebar';

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setSidebarOpen(!sidebarOpen)}>
        Toggle Sidebar
      </button>
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />
      <main>Content</main>
    </div>
  );
}
```

## Styling

The sidebar uses CSS modules with the following key classes:

- `.sidebar` - Main sidebar container
- `.overlay` - Mobile overlay background
- `.nav` - Navigation links container
- `.link` - Individual navigation links
- `.active` - Active/current page link
- `.userInfo` - User information section
- `.mobileHeader` - Mobile header with close button

## Integration with DashboardLayout

The sidebar is integrated with the `DashboardLayout` component:

```tsx
// DashboardLayout.tsx
export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div>
      <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div>
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={() => setSidebarOpen(false)} 
        />
        <main>{children}</main>
      </div>
    </div>
  );
}
```

## Authentication Integration

The sidebar automatically:
- Gets user information from `AuthContext`
- Shows appropriate navigation based on user role
- Hides itself if user is not authenticated
- Displays user avatar and role information

## Accessibility Features

- **ARIA Labels**: Proper labels for screen readers
- **Keyboard Navigation**: Tab navigation support
- **Focus Management**: Proper focus handling
- **Semantic HTML**: Uses proper semantic elements
- **Color Contrast**: Meets accessibility standards

## Testing

The component includes comprehensive tests covering:
- Role-based navigation rendering
- Mobile/desktop responsive behavior
- User authentication states
- Click handlers and callbacks
- Active state highlighting

Run tests with:
```bash
npm test Sidebar.test.tsx
```

## Browser Support

- **Modern Browsers**: Chrome, Firefox, Safari, Edge
- **Mobile Browsers**: iOS Safari, Chrome Mobile
- **CSS Features**: CSS Grid, Flexbox, CSS Custom Properties
- **JavaScript**: ES6+ features

## Performance Considerations

- **Lazy Loading**: Only renders when user is authenticated
- **Efficient Re-renders**: Minimal re-renders on state changes
- **CSS Animations**: Hardware-accelerated transitions
- **Memory Management**: Proper cleanup of event listeners

## Future Enhancements

- **Collapsible Sections**: Group related navigation items
- **Search Functionality**: Search within navigation
- **Custom Icons**: Support for custom navigation icons
- **Theme Support**: Dark/light theme variations
- **Keyboard Shortcuts**: Quick navigation shortcuts
