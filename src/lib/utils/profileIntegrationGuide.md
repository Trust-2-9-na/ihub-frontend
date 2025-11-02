# Profile Integration Guide

## Backend API Endpoints

### Student Profile
- **GET** `http://localhost:9000/api/student/profile`
- **PUT** `http://localhost:9000/api/student/profile`

### Mentor Profile  
- **GET** `http://localhost:9000/api/mentor/profile`
- **PUT** `http://localhost:9000/api/mentor/profile`

### Supervisor Profile
- **GET** `http://localhost:9000/api/supervisor/profile`
- **PUT** `http://localhost:9000/api/supervisor/profile`

## Backend Response Structure

### GET Response
```json
{
  "data": {
    "profile": {
      "address": null,
      "bio": null,
      "email": "user@example.com",
      "first_name": "",
      "last_name": "",
      "phone": null,
      "user_id": 3,
      "username": "username"
    }
  },
  "status": "Profile fetched successfully",
  "status_code": 200
}
```

### PUT Request Body
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "address": "123 Main St",
  "bio": "About me...",
  // Student-specific fields
  "school": "University Name",
  "program": "Computer Science",
  "year_of_study": "3rd Year",
  // Mentor/Supervisor-specific fields
  "department": "Engineering",
  "organization": "Tech Corp",
  "expertise": "Web Development",
  "years_exp": 5
}
```

## Frontend Implementation

### 1. Profile API (`src/lib/api/profile.ts`)
- `getUserProfile(userRole)` - Fetches profile data
- `updateUserProfile(userId, profileData, userRole)` - Updates profile data
- Automatic token management with API client
- Role-based endpoint selection

### 2. UserProfile Component (`src/components/profile/UserProfile.tsx`)
- **Features:**
  - Automatic profile loading on mount
  - Role-based form fields
  - Edit/Save functionality
  - Loading states
  - Error handling
  - Real-time form validation

- **Role-Specific Fields:**
  - **Student:** school, program, year_of_study
  - **Mentor/Supervisor:** department, organization, expertise, years_exp
  - **All Roles:** first_name, last_name, phone, address, bio

### 3. Enhanced User Interface (`src/context/AuthContext.tsx`)
- Extended User interface with profile fields
- Support for all profile data types

## Usage Examples

### Basic Profile Display
```tsx
import UserProfile from '../components/profile/UserProfile';

function ProfilePage() {
  return <UserProfile />;
}
```

### API Usage
```tsx
import { getUserProfile, updateUserProfile } from '../lib/api/profile';

// Fetch profile
const profile = await getUserProfile('student');

// Update profile
const result = await updateUserProfile('123', {
  first_name: 'John',
  last_name: 'Doe',
  // ... other fields
}, 'student');
```

## Key Features

✅ **Automatic Profile Loading** - Fetches profile data on component mount  
✅ **Role-Based Forms** - Different fields for different user roles  
✅ **Real-Time Updates** - Form data updates immediately  
✅ **Error Handling** - Comprehensive error handling and user feedback  
✅ **Loading States** - Visual feedback during API calls  
✅ **Secure API Calls** - Automatic token management  
✅ **Type Safety** - Full TypeScript support  

## Testing

Use the `ProfileTest` component to test API functionality:

```tsx
import ProfileTest from '../components/profile/ProfileTest';

// Add to any page for testing
<ProfileTest />
```

## Backend Requirements

### Required Headers
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

### Expected Response Format
- Consistent `{data: {profile: {...}}, status, status_code}` structure
- Proper HTTP status codes
- Error messages in response body

## Security Notes

- All API calls use secure token authentication
- Profile data is validated before sending
- User can only access their own profile
- Automatic token refresh on API calls
