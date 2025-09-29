# Settings Component

A comprehensive settings management system for the IHMS frontend application with tabbed interface and role-based access.

## Overview

The Settings component provides a modern, user-friendly interface for managing user preferences, account information, security settings, and notifications. It features a clean tabbed design with responsive layout and comprehensive form handling.

## Features

- **Tabbed Interface**: Clean navigation between different settings sections
- **Account Management**: Personal information and profile settings
- **Preferences**: Theme, language, timezone, and display preferences
- **Security Settings**: Password management, 2FA, and security preferences
- **Notifications**: Granular control over notification preferences
- **Responsive Design**: Optimized for both desktop and mobile devices
- **Form Validation**: Client-side validation with error handling
- **API Integration**: Ready for backend integration
- **Accessibility**: Full keyboard navigation and screen reader support

## Component Structure

### Main Settings Component
```tsx
<Settings />
```

### Sub-components
- **AccountSettings**: Personal information management
- **PreferencesSettings**: User preferences and appearance
- **SecuritySettings**: Security and privacy controls
- **NotificationsSettings**: Notification preferences

## Settings Sections

### 1. Account Settings
Manage personal information and profile details:
- **Username**: Display name
- **Email**: Contact email address
- **First Name**: User's first name
- **Last Name**: User's last name
- **Phone**: Contact phone number
- **Bio**: Personal description

**Features:**
- Edit mode with save/cancel functionality
- Form validation
- Real-time feedback
- Auto-save capability

### 2. Preferences
Customize application appearance and behavior:
- **Theme**: Light, Dark, or Auto
- **Language**: Interface language selection
- **Timezone**: Local timezone setting
- **Date Format**: Date display preference

**Options:**
- Theme switching with system preference detection
- Multi-language support
- Timezone auto-detection
- Flexible date formatting

### 3. Security Settings
Manage account security and privacy:
- **Two-Factor Authentication**: Enhanced security
- **Login Alerts**: Notification of login attempts
- **Session Timeout**: Auto-logout configuration
- **Password Management**: Change password
- **Data Export**: Download personal data

**Security Features:**
- Toggle-based controls
- Password strength validation
- Session management
- Data portability

### 4. Notifications
Control notification preferences:
- **Email Notifications**: Email-based alerts
- **Push Notifications**: Browser notifications
- **SMS Notifications**: Text message alerts
- **Marketing Emails**: Promotional content
- **System Updates**: Platform notifications
- **Security Alerts**: Security-related notifications

**Notification Types:**
- Granular control per notification type
- Toggle-based interface
- Real-time preference updates
- Unsubscribe options

## Usage Examples

### Basic Implementation
```tsx
import Settings from '../components/settings/Settings';

function SettingsPage() {
  return (
    <DashboardLayout>
      <Settings />
    </DashboardLayout>
  );
}
```

### With Route Protection
```tsx
import Settings from '../components/settings/Settings';
import RoleRedirect from '../guards/RoleRedirect';

function SettingsPage() {
  return (
    <RoleRedirect allowedRoles={["student", "mentor", "supervisor", "admin"]}>
      <DashboardLayout>
        <Settings />
      </DashboardLayout>
    </RoleRedirect>
  );
}
```

### Custom Settings Context
```tsx
import { SettingsProvider } from '../context/SettingsContext';

function App() {
  return (
    <SettingsProvider>
      <Settings />
    </SettingsProvider>
  );
}
```

## API Integration

### Settings API Endpoints

**Get User Settings**
```typescript
GET /api/users/{userId}/settings
Authorization: Bearer {token}
```

**Update User Settings**
```typescript
PUT /api/users/{userId}/settings
Authorization: Bearer {token}
Content-Type: application/json

{
  "theme": "dark",
  "language": "en",
  "emailNotifications": true,
  // ... other settings
}
```

**Change Password**
```typescript
POST /api/users/{userId}/change-password
Authorization: Bearer {token}
Content-Type: application/json

{
  "currentPassword": "string",
  "newPassword": "string"
}
```

**Export User Data**
```typescript
GET /api/users/{userId}/export-data
Authorization: Bearer {token}
```

### API Utility Functions
```typescript
import { 
  getUserSettings, 
  updateUserSettings, 
  changePassword, 
  exportUserData 
} from '../lib/api/settings';

// Fetch user settings
const settings = await getUserSettings(userId, token);

// Update settings
const result = await updateUserSettings(userId, newSettings, token);

// Change password
const passwordResult = await changePassword(userId, current, new, token);

// Export data
const exportResult = await exportUserData(userId, token);
```

## Styling and Theming

### CSS Modules
The component uses CSS modules for styling:
```css
/* Settings.module.css */
.container { /* Main container */ }
.settingsContainer { /* Grid layout */ }
.sidebar { /* Navigation sidebar */ }
.content { /* Main content area */ }
.tab { /* Tab buttons */ }
.preferenceItem { /* Individual preference */ }
.toggle { /* Toggle switches */ }
```

### Responsive Design
- **Desktop**: Sidebar navigation with main content area
- **Tablet**: Horizontal tab navigation
- **Mobile**: Stacked layout with collapsible sections

### Theme Support
- Light and dark theme compatibility
- CSS custom properties for theming
- System preference detection
- Smooth theme transitions

## Accessibility

### Keyboard Navigation
- **Tab**: Navigate through settings sections
- **Arrow Keys**: Navigate within tab groups
- **Enter/Space**: Activate buttons and toggles
- **Escape**: Cancel edit mode

### Screen Reader Support
- **ARIA Labels**: Descriptive labels for all controls
- **Role Attributes**: Proper semantic structure
- **Live Regions**: Dynamic content announcements
- **Heading Structure**: Logical heading hierarchy

### Visual Accessibility
- **High Contrast**: Meets WCAG AA standards
- **Focus Indicators**: Clear focus outlines
- **Color Independence**: Information not conveyed by color alone
- **Text Scaling**: Responsive to font size changes

## Performance Optimization

### Code Splitting
```typescript
const Settings = lazy(() => import('./Settings'));
```

### Memoization
```typescript
const MemoizedPreferences = memo(PreferencesSettings);
```

### Efficient Updates
- Debounced form inputs
- Optimistic UI updates
- Minimal re-renders
- Efficient state management

## Testing

### Unit Tests
```typescript
describe('Settings Component', () => {
  it('should render all settings tabs', () => {
    // Test implementation
  });
  
  it('should handle form submission', () => {
    // Test implementation
  });
  
  it('should toggle preferences correctly', () => {
    // Test implementation
  });
});
```

### Integration Tests
- API integration testing
- Route protection testing
- Cross-browser compatibility
- Mobile responsiveness

### Accessibility Tests
- Screen reader compatibility
- Keyboard navigation
- Color contrast validation
- ARIA attribute verification

## Browser Support

### Modern Browsers
- **Chrome**: 80+
- **Firefox**: 75+
- **Safari**: 13+
- **Edge**: 80+

### Mobile Browsers
- **iOS Safari**: 12+
- **Chrome Mobile**: 80+
- **Firefox Mobile**: 68+
- **Samsung Internet**: 10+

## Security Considerations

### Data Protection
- Sensitive data encryption
- Secure API communication
- Input sanitization
- XSS prevention

### Privacy
- Minimal data collection
- User consent management
- Data retention policies
- Export/delete capabilities

## Future Enhancements

### Planned Features
- **Advanced Theming**: Custom color schemes
- **Plugin System**: Extensible settings sections
- **Bulk Operations**: Import/export settings
- **Admin Controls**: Organization-wide settings

### Performance Improvements
- Virtual scrolling for large lists
- Progressive loading
- Background sync
- Offline support

## Troubleshooting

### Common Issues
1. **Settings Not Saving**: Check API connectivity
2. **Theme Not Applying**: Verify CSS loading
3. **Responsive Issues**: Check viewport settings
4. **Accessibility Problems**: Run accessibility audit

### Debug Tools
- React DevTools for component state
- Network tab for API calls
- Console for error messages
- Lighthouse for performance

## Best Practices

### Development
- Use TypeScript for type safety
- Implement proper error boundaries
- Follow React best practices
- Write comprehensive tests

### Design
- Maintain consistent spacing
- Use clear visual hierarchy
- Provide immediate feedback
- Keep forms simple

### Performance
- Minimize bundle size
- Optimize rendering
- Use efficient state management
- Implement proper caching
