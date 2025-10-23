# Backend Server Setup for IHMS Frontend

## Issue Resolution: HTTP 500 Error in getStudentCohorts

### Problem
The frontend was throwing an HTTP 500 error when trying to fetch student cohorts because the `/api/student/cohorts` endpoint was missing from the backend server.

### Solution
The backend server (`ihms-backend-server.js`) has been updated with the missing cohort endpoints.

## Quick Start

### 1. Install Dependencies
```bash
npm install express cors
```

### 2. Start the Backend Server
```bash
# Option 1: Direct start
node ihms-backend-server.js

# Option 2: Using the helper script
node start-backend.js
```

### 3. Verify Server is Running
The server will start on `http://localhost:9000` and display:
```
🚀 IHMS Backend server running on http://localhost:9000
📋 Health check: http://localhost:9000/health
🔑 Login API: http://localhost:9000/api/login
📝 Signup APIs:
   - Student: http://localhost:9000/api/signup/student
   - Mentor: http://localhost:9000/api/signup/mentor
   - Supervisor: http://localhost:9000/api/signup/supervisor
📧 Verification APIs:
   - Resend: http://localhost:9000/api/auth/resend-verification
   - Check: http://localhost:9000/api/auth/check-verification
📊 Cohort APIs:
   - Student cohorts: http://localhost:9000/api/student/cohorts
   - Admin cohorts: http://localhost:9000/api/admin/cohorts
```

## New Endpoints Added

### GET /api/student/cohorts
- **Purpose**: Fetch cohorts assigned to a student
- **Response**: Array of cohort objects
- **Authentication**: Required (Bearer token)

### GET /api/admin/cohorts
- **Purpose**: List all cohorts (admin view)
- **Query Parameters**: 
  - `page` (optional): Page number (default: 1)
  - `page_size` (optional): Items per page (default: 10)
- **Response**: Paginated cohort data

### POST /api/admin/cohorts
- **Purpose**: Create a new cohort
- **Body**: `{ name, description, start_date, end_date }`
- **Response**: Created cohort object

## Sample Data
The server includes sample cohorts for testing:
- Innovation Hub 2024 - Cohort A (AI/ML focus)
- Innovation Hub 2024 - Cohort B (Web/Mobile focus)

## Environment Configuration
Make sure your frontend is configured to use the correct API base URL:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:9000/api
```

## Testing the Fix
1. Start the backend server
2. Start your Next.js frontend (`npm run dev`)
3. Navigate to a page that uses `useStudentCohorts` hook
4. The error should be resolved and cohorts should load successfully

## Next Steps
- Replace mock data with real database integration
- Implement proper JWT token validation
- Add user-cohort assignment logic
- Implement cohort enrollment/disenrollment endpoints



