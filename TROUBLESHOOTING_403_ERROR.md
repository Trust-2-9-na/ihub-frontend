# Troubleshooting 403 Error - Access Denied for Cohorts

## Problem
Users with System Admin role are getting 403 Forbidden error when trying to access cohorts.

## Error Details
```
Access denied: You do not have permission to view cohorts.

User Details:
  - Username: System Administrator
  - Role: admin
  - Admin Type: SystemAdmin
at fetchCohorts (src\lib\api\cohorts.ts:190:13)
```

## Latest Error Message (Improved)
The error message now provides more detailed guidance:
```
Access denied: You do not have permission to view cohorts.

User Details:
  - Username: <username>
  - Role: admin
  - Admin Type: SystemAdmin

Possible Solutions:
1. Ensure your backend API is configured to allow SystemAdmin users to access /api/admin/cohorts
2. Check if your user account has the necessary permissions in the database
3. Verify that the backend authentication middleware correctly identifies your role and permissions
4. Contact your system administrator to configure backend permissions for your role
```

## What We Added for Debugging

### 1. Enhanced API Client Logging
The API client now logs detailed information about each request:
- User details (username, role, adminType)
- Token information
- Request URL and method
- Response status

**To see the logs:**
1. Open browser console (F12)
2. Look for messages prefixed with:
   - 🔑 Making authenticated request
   - 🌐 API Request
   - 📥 API Response
   - ❌ 403 Forbidden

### 2. Better Error Messages
Error messages now include:
- Username
- Current role
- Admin type (SystemAdmin vs OpsAdmin)

## Root Causes & Solutions

### 1. Backend Not Configured for Admin Access

**Symptom:** 403 error for System Admins

**Solution:** Configure backend to allow admin users to access cohort endpoints

**Check:**
- Backend middleware for authorization
- Role-based access control (RBAC) configuration
- Ensure `/api/admin/cohorts` endpoint allows Admin/SuperAdmin roles

### 2. Token Missing Required Claims

**Symptom:** Token valid but backend rejects

**Solution:** Ensure token includes role and permissions

**Debug:**
1. Check browser console for token info
2. Verify user role in token payload
3. Compare token claims with backend expectations

### 3. Backend Endpoint Not Implemented

**Symptom:** 404 or 403 for cohorts endpoint

**Solution:** Implement the endpoint on backend

**Endpoints needed:**
- `GET /api/admin/cohorts` - List cohorts
- `POST /api/admin/cohorts` - Create cohort
- `PUT /api/admin/cohorts/:id` - Update cohort
- `DELETE /api/admin/cohorts` - Delete cohorts

### 4. Middleware Authorization Issues

**Symptom:** Inconsistent 403 errors

**Solution:** Review backend middleware

**Check:**
- Authentication middleware (token validation)
- Authorization middleware (role/permission checks)
- Order of middleware execution

## Quick Debugging Steps

### 1. Check Browser Console
Look for these log messages:
```
🔑 Making authenticated request: { endpoint, user, role, adminType }
🌐 API Request: { url, method, hasAuth }
📥 API Response: { status, statusText, ok }
```

### 2. Check Token Data
```javascript
// Run in browser console
localStorage.getItem('tokenData')
```

### 3. Verify Backend Endpoint
```bash
# Check if endpoint exists
curl -X GET http://localhost:9000/api/admin/cohorts \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Check Backend Logs
Look for:
- Token validation errors
- Role checking failures
- Permission denied messages

## Frontend Changes Made

### Modified Files:
1. `src/lib/api/apiClient.ts` - Added detailed logging
2. `src/lib/api/cohorts.ts` - Added better error messages with user context

### New Logging:
- Token preview in requests
- User role and adminType in requests
- Response status and details
- Full error context with user info

## Next Steps

1. **Enable Console Logging:**
   - Open browser DevTools (F12)
   - Go to Console tab
   - Try accessing cohorts again
   - Check the logged information

2. **Verify User Role:**
   - Look for "🔑 Making authenticated request"
   - Check the user, role, and adminType fields
   - Ensure they match backend expectations

3. **Check Backend:**
   - Verify the endpoint exists
   - Check middleware configuration
   - Ensure correct role/permission mapping

4. **Contact Backend Team:**
   - Share the console logs
   - Provide user role and adminType
   - Request backend configuration update

## Temporary Workaround

If backend configuration cannot be changed immediately:

1. Check the backend code for cohort endpoints
2. Verify which roles are allowed
3. Temporarily add SystemAdmin role to allowed roles
4. Or use a different endpoint that your role can access

## Production Checklist

- [ ] Verify backend has cohort endpoints implemented
- [ ] Check backend middleware allows Admin/SuperAdmin roles
- [ ] Ensure tokens include correct role claims
- [ ] Test with both SystemAdmin and OpsAdmin users
- [ ] Review RBAC configuration
- [ ] Add monitoring for 403 errors

## Additional Resources

- Backend API Documentation: [Link to backend docs]
- Authentication Guide: `BACKEND_SETUP.md`
- Environment Setup: `ENVIRONMENT_SETUP.md`

