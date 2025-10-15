# Environment Setup Guide

## Required Environment Variables

To prevent the logout NetworkError, you need to set the following environment variables:

### 1. Create a `.env.local` file in your project root:

```bash
# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:9000

# Google OAuth Configuration (if using Google login)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here
```

### 2. For Production

Update the `NEXT_PUBLIC_API_BASE_URL` to point to your production API:

```bash
NEXT_PUBLIC_API_BASE_URL=https://your-api-domain.com
```

## The Logout Error Fix

The logout NetworkError was caused by:

1. **Missing Environment Variable**: `NEXT_PUBLIC_API_BASE_URL` was not set
2. **Undefined URL**: This caused fetch requests to `undefined/auth/logout`
3. **Poor Error Handling**: The error wasn't handled gracefully

### What was fixed:

1. ✅ Added fallback URL (`http://localhost:9000`) when environment variable is missing
2. ✅ Improved error handling in logout functions
3. ✅ Added validation to prevent undefined URL requests
4. ✅ Made logout more resilient to network failures

## Testing the Fix

After setting up the environment variables:

1. Start your backend API server
2. Start your frontend development server
3. Login to the application
4. Try logging out - it should work without NetworkError

If you still see issues, check:
- Backend API is running on the correct port
- API endpoints are accessible
- Network connectivity between frontend and backend
