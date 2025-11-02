# Backend Integration Guide

## Updated Backend Response Structure

The backend now returns a simplified response structure for login:

```json
{
  "data": {
    "role": "student",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "status": "Login successful",
  "status_code": 200
}
```

## Changes Made

### 1. JWT Token Decoder (`src/lib/utils/jwtDecoder.ts`)
- Added utility functions to decode JWT tokens
- Extract user information and expiration time from JWT payload
- Handle token validation and expiration checking

### 2. Updated Login Flow (`src/pages/login/index.tsx`)
- Modified to handle new backend response structure
- Decodes JWT token to extract user information
- Creates user object from email and role data
- Uses JWT expiration time instead of hardcoded values

### 3. Enhanced Token Storage (`src/lib/utils/tokenStorage.ts`)
- Updated to handle cases where refresh token is not available
- Clears refresh token when not provided in response

### 4. Updated API Client (`src/lib/api/apiClient.ts`)
- Enhanced to handle scenarios without refresh tokens
- Graceful fallback when refresh is not possible

### 5. Enhanced AuthContext (`src/context/AuthContext.tsx`)
- Added automatic token expiration checking
- Logs out users when tokens expire
- Handles cases where refresh tokens are not available

## JWT Token Structure

The JWT token contains the following payload:
```json
{
  "user_id": "6251e698-c87c-43b5-82dd-1b698ff2ad47",
  "role": "Student",
  "exp": 1759227297,
  "iat": 1759223697
}
```

## Key Features

✅ **JWT Decoding**: Safely extracts user info and expiration from JWT  
✅ **Automatic Expiration**: Logs out users when tokens expire  
✅ **Graceful Fallback**: Handles missing refresh tokens  
✅ **Secure Storage**: Maintains secure cookie storage  
✅ **Error Handling**: Proper error handling for invalid tokens  

## Backend Requirements

### Current Implementation
- ✅ JWT token with user_id, role, exp, iat
- ✅ Role-based response structure
- ✅ Proper HTTP status codes

### Optional Enhancements
- 🔄 Refresh token support for extended sessions
- 🔄 Token validation endpoint
- 🔄 Logout endpoint for token invalidation

## Usage Example

```typescript
// Login with new backend response
const response = await apiLogin(email, password);
const { data } = response;

// JWT is automatically decoded and stored
// User is redirected to appropriate dashboard
// Token expiration is handled automatically
```

## Security Notes

- JWT tokens are decoded client-side for convenience
- Server-side validation should always be performed
- Tokens are stored securely in cookies
- Automatic logout prevents expired token usage
