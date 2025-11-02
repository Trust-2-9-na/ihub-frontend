# User Profile Component

A comprehensive user profile management component for the IHMS frontend application.

## Features

- **View Profile**: Display user information with a clean, modern design
- **Edit Profile**: In-place editing with form validation
- **Role-based Styling**: Different colors and icons for different user roles
- **Responsive Design**: Works on desktop and mobile devices
- **Loading States**: Shows loading indicators during save operations
- **Error Handling**: Displays success/error messages for user feedback
- **API Integration**: Ready for backend integration with profile update endpoints

## Components

### UserProfile.tsx
The main profile component that handles:
- Profile display and editing
- Form state management
- API calls for profile updates
- Loading and error states

### Profile Page
Located at `/profile`, accessible to all authenticated users.

## Usage

The profile component is automatically integrated into:
- **Navbar**: Profile link in user dropdown menu
- **Sidebar**: Profile link in navigation menu
- **Mobile Menu**: Profile link in mobile navigation

## API Integration

The component expects the following API endpoints:

### Update Profile
```
PUT /api/users/{userId}/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "username": "string",
  "email": "string", 
  "firstName": "string",
  "lastName": "string",
  "bio": "string",
  "phone": "string",
  "department": "string"
}
```

### Get Profile
```
GET /api/users/{userId}/profile
Authorization: Bearer {token}
```

## Styling

The component uses CSS modules with:
- Modern gradient header design
- Role-based color coding
- Responsive grid layout
- Smooth animations and transitions
- Accessible form controls

## User Roles

The component supports all user roles:
- **Student**: Blue theme
- **Mentor**: Green theme  
- **Supervisor**: Purple theme
- **Admin**: Red theme

Each role gets appropriate icons and color coding throughout the interface.
