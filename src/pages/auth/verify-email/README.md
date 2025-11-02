# Email Verification Page

## Overview
This page handles email verification for new user registrations. Users are redirected here after completing the signup process and must verify their email address before they can log in.

## Features

### User Experience
- **Clear Instructions**: Users see exactly what they need to do
- **Email Display**: Shows the email address where verification was sent
- **Visual Feedback**: Icons and status messages guide the user
- **Resend Functionality**: Users can request a new verification email
- **Countdown Timer**: Prevents spam by limiting resend frequency
- **Status Checking**: Users can check if their email has been verified

### Technical Features
- **Responsive Design**: Works on all device sizes
- **Loading States**: Visual feedback during API calls
- **Error Handling**: Clear error messages for failed operations
- **URL Parameters**: Email can be passed via URL or retrieved from localStorage
- **API Integration**: Ready for backend email verification services

## API Endpoints

### POST /api/auth/resend-verification
Resends a verification email to the user.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "message": "Verification email sent successfully",
  "email": "user@example.com"
}
```

### POST /api/auth/check-verification
Checks if the user's email has been verified.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "verified": true,
  "message": "Email verified successfully"
}
```

## Integration with Signup Flow

1. User completes signup form
2. Email is stored in localStorage
3. User is redirected to `/auth/verify-email?email=user@example.com`
4. User receives verification email
5. User clicks verification link in email
6. User returns to verification page and clicks "I've Verified My Email"
7. System checks verification status
8. If verified, user is redirected to login page

## Styling

The page uses the same design system as the signup pages with:
- Indigo color theme for verification-specific elements
- Consistent card layout and spacing
- Responsive design with mobile-first approach
- Tailwind v3 utility classes

## TODO: Backend Integration

The current implementation includes placeholder API endpoints. To complete the integration:

1. **Email Service**: Integrate with an email service (SendGrid, AWS SES, etc.)
2. **Database**: Store verification tokens and status in your database
3. **Token Generation**: Create secure verification tokens
4. **Email Templates**: Design HTML email templates
5. **Verification Logic**: Implement actual verification checking logic

## Security Considerations

- Verification tokens should be time-limited (e.g., 24 hours)
- Tokens should be cryptographically secure
- Rate limiting should be implemented for resend functionality
- Email addresses should be validated before sending
