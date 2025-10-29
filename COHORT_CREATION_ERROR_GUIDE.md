# Cohort Creation Error Troubleshooting Guide

## Error: "Server error: The backend server encountered an internal error"

This error occurs when the frontend successfully connects to the backend server, but the backend encounters an internal error while processing the cohort creation request.

## Quick Diagnosis Steps

### 1. Check Backend Server Status
```bash
# Check if backend is running on port 9000
netstat -an | findstr :9000
```

### 2. Test API Endpoint Directly
```bash
# Test the cohort creation endpoint
curl -X POST http://localhost:9000/api/admin/cohorts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"Test Cohort","description":"Test","start_date":"2024-01-01","end_date":"2024-12-31"}'
```

### 3. Check Backend Logs
Look for error messages in your backend server logs that might indicate:
- Database connection issues
- Missing environment variables
- Authentication/authorization problems
- Data validation errors

## Common Causes and Solutions

### 1. Database Connection Issues
**Symptoms:** Backend logs show database connection errors
**Solution:** 
- Verify database is running
- Check database connection string
- Ensure database user has proper permissions

### 2. Missing Environment Variables
**Symptoms:** Backend logs show "undefined" or "null" values
**Solution:**
- Check `.env` file in backend project
- Verify all required environment variables are set
- Restart backend server after adding variables

### 3. Authentication Issues
**Symptoms:** Backend returns 401/403 errors
**Solution:**
- Verify JWT token is valid
- Check user permissions for cohort creation
- Ensure user has admin role

### 4. Data Validation Errors
**Symptoms:** Backend logs show validation errors
**Solution:**
- Check date format (should be YYYY-MM-DD)
- Verify all required fields are provided
- Ensure start_date < end_date

## Frontend Improvements Made

### Enhanced Error Handling
- Added detailed error logging with request/response data
- Implemented retry mechanism for transient server errors
- Added user-friendly error messages with troubleshooting steps

### Better Debugging
- Created `ErrorDebugger` component for better error display
- Added comprehensive logging throughout the API call chain
- Implemented exponential backoff for retries

## Backend Checklist

### Required Environment Variables
- `DATABASE_URL` - Database connection string
- `JWT_SECRET` - Secret for JWT token signing
- `PORT` - Server port (default: 9000)

### Database Schema Requirements
Ensure the cohorts table exists with proper columns:
- `id` (primary key)
- `name` (varchar)
- `description` (text)
- `start_date` (date)
- `end_date` (date)
- `created_at` (timestamp)
- `updated_at` (timestamp)

### API Endpoint Requirements
The `/api/admin/cohorts` POST endpoint should:
- Validate authentication token
- Check user permissions (admin role)
- Validate request data
- Insert new cohort into database
- Return success response with cohort data

## Testing the Fix

1. **Check Browser Console**: Look for detailed error logs
2. **Verify Backend Logs**: Check for specific error messages
3. **Test with Different Data**: Try creating a cohort with minimal data
4. **Check Network Tab**: Verify the request is reaching the backend

## Next Steps

If the error persists after checking the above:

1. **Backend Investigation**: Check backend server logs for specific error details
2. **Database Check**: Verify database connectivity and schema
3. **Environment Check**: Ensure all required environment variables are set
4. **Permission Check**: Verify user has proper admin permissions

## Contact Information

If you need further assistance:
- Check backend server logs for detailed error information
- Verify all environment variables are properly configured
- Ensure database is accessible and schema is correct

