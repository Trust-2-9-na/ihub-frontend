# Google OAuth Integration

This directory contains the Google OAuth integration for the IHMS frontend application using NextAuth.js.

## Setup Instructions

### 1. Environment Variables

Create a `.env.local` file in your project root with the following variables:

```env
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-key-here

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here

# API Configuration
API_BASE_URL=http://localhost:8000
```

### 2. Google Cloud Console Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" in the left sidebar
5. Click "Create Credentials" > "OAuth 2.0 Client IDs"
6. Configure the OAuth consent screen:
   - Add your application name
   - Add your domain (e.g., `localhost:3000` for development)
   - Add your email address
7. Create the OAuth client:
   - Application type: "Web application"
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
8. Copy the Client ID and Client Secret to your `.env.local` file

### 3. NextAuth Secret

Generate a secure secret for NextAuth:

```bash
openssl rand -base64 32
```

Or use an online generator: https://generate-secret.vercel.app/32

## File Structure

```
src/lib/auth/
├── nextauth.config.ts    # NextAuth configuration
└── README.md            # This file

src/pages/api/auth/
├── [...nextauth].ts     # NextAuth API route
└── google-user.ts       # Google user management API

src/components/buttons/
└── GoogleLoginButton.tsx # Google login button component

src/lib/api/
└── google-auth.ts       # Google authentication utilities
```

## Usage

### Google Login Button

```tsx
import GoogleLoginButton from '../components/buttons/GoogleLoginButton';

function LoginPage() {
  const handleGoogleSuccess = () => {
    console.log('Google login successful');
  };

  const handleGoogleError = (error: string) => {
    console.error('Google login error:', error);
  };

  return (
    <GoogleLoginButton
      onSuccess={handleGoogleSuccess}
      onError={handleGoogleError}
      className="w-full"
      size="lg"
    />
  );
}
```

### Google Authentication Utilities

```tsx
import { googleSignIn, googleSignOut, checkGoogleSession } from '../lib/api/google-auth';

// Sign in with Google
const result = await googleSignIn();
if (result.success) {
  console.log('User:', result.user);
  console.log('Token:', result.token);
}

// Sign out
await googleSignOut();

// Check current session
const user = await checkGoogleSession();
```

## API Endpoints

### POST /api/auth/google-user

Creates or updates a user with Google account information.

**Request Body:**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "googleId": "google_user_id",
  "image": "https://example.com/avatar.jpg"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "username": "John Doe",
    "email": "user@example.com",
    "role": "student",
    "googleId": "google_user_id",
    "image": "https://example.com/avatar.jpg"
  },
  "token": "jwt_token_here",
  "message": "Google user created successfully"
}
```

## Features

- **Seamless Integration**: Works with existing authentication system
- **User Management**: Automatically creates/updates users with Google accounts
- **Role Assignment**: Assigns default role to Google users
- **Error Handling**: Comprehensive error handling and user feedback
- **Responsive Design**: Mobile-friendly Google login button
- **Accessibility**: Full keyboard navigation and screen reader support

## Security Considerations

1. **Environment Variables**: Never commit `.env.local` to version control
2. **HTTPS**: Use HTTPS in production for secure OAuth flow
3. **Domain Validation**: Ensure authorized domains match your deployment
4. **Token Security**: Store tokens securely and implement proper expiration
5. **User Data**: Validate and sanitize user data from Google

## Troubleshooting

### Common Issues

1. **"Invalid client" error**: Check that GOOGLE_CLIENT_ID is correct
2. **"Redirect URI mismatch"**: Ensure redirect URI matches Google Console settings
3. **"Invalid secret" error**: Verify GOOGLE_CLIENT_SECRET is correct
4. **CORS errors**: Check that NEXTAUTH_URL is set correctly

### Debug Mode

Enable debug mode by adding to your `.env.local`:

```env
NEXTAUTH_DEBUG=true
```

This will provide detailed logs in the console.

## Production Deployment

1. Update environment variables with production values
2. Update Google Console with production domain
3. Ensure HTTPS is enabled
4. Update NEXTAUTH_URL to production URL
5. Generate new NEXTAUTH_SECRET for production

## Testing

The Google OAuth integration includes comprehensive tests:

```bash
npm test -- --testPathPattern=GoogleLoginButton
```

## Support

For issues with Google OAuth integration:

1. Check the [NextAuth.js documentation](https://next-auth.js.org/)
2. Review [Google OAuth documentation](https://developers.google.com/identity/protocols/oauth2)
3. Check the browser console for error messages
4. Verify environment variables are set correctly
