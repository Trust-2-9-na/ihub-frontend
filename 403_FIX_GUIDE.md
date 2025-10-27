# 403 Error Fix Guide

## Current Situation

The frontend is correctly identifying you as a **System Administrator** with `admin` role and `SystemAdmin` adminType. However, when trying to access the cohorts list at `/api/admin/cohorts`, the backend is returning a **403 Forbidden** error.

## Frontend Changes Made

I've improved the error handling to provide better diagnostics:

1. **Enhanced Error Message** (`src/lib/api/cohorts.ts:190-201`)
   - Now shows detailed user information
   - Provides possible solutions
   - Helps debug the issue

2. **Preserved Error Details** (`src/lib/api/cohorts.ts:223-241`)
   - Detailed error messages are now properly displayed to the user
   - No longer replaced with generic messages

## The Root Cause

The backend is rejecting requests to `/api/admin/cohorts` for users with `SystemAdmin` adminType. This is a **backend authorization issue**, not a frontend problem.

### Why This Happens

According to the frontend privilege system in `src/lib/admin/privileges.ts`, System Admins have `cohort_read` privilege and should be able to view cohorts. However, the backend middleware is likely checking for a different permission or role.

## What You Need to Fix (Backend)

You need to configure your backend to allow System Admins to access the cohorts endpoint. Here are the possible solutions:

### Option 1: Update Backend Middleware

Modify your backend middleware that handles `/api/admin/cohorts` to allow `SystemAdmin` adminType:

```javascript
// Backend middleware example
if (user.role === 'admin' && user.adminType === 'SystemAdmin') {
  // Allow read access to cohorts
  return next();
}
```

### Option 2: Check Backend Permission System

Ensure your backend has the correct permissions configured:

- System Admins should have read-only access to cohorts
- The permission check should recognize `adminType: 'SystemAdmin'`

### Option 3: Use a Different Endpoint

Maybe System Admins should use a different endpoint, such as:
- `/api/admin/cohorts/view` (read-only)
- `/api/system-admin/cohorts`
- Or similar

## Debugging Steps

To help diagnose the issue, check:

### 1. Backend Logs
Look for authorization middleware logs:
```bash
# Check what the backend is receiving
# Look for logs about the Authorization header and user role
```

### 2. Token Claims
Verify the token includes the correct claims:
```javascript
// Decode the JWT token payload
// It should include: role, adminType, permissions
```

### 3. Database User Record
Check your user record has the correct adminType:
```sql
SELECT username, role, admin_type FROM users WHERE username = 'System Administrator';
-- Should show: role='admin', admin_type='SystemAdmin'
```

### 4. Backend Route Configuration
Check if the route requires specific permissions:
```javascript
// Check backend routes configuration
// Look for /api/admin/cohorts route definition
// See what middleware/permissions it requires
```

## Temporary Workaround

If you need immediate access while fixing the backend:

### For Development
1. Temporarily update backend middleware to allow SystemAdmin access
2. Or login as an OpsAdmin user instead
3. Or directly access the cohorts database

### For Production
1. Contact your backend team to configure permissions
2. Provide them with the user details from the error message
3. Share this guide with them

## Expected Backend Configuration

The backend should allow:
- **System Admins**: Read-only access to cohorts (view/list)
- **Ops Admins**: Full access to cohorts (create/read/update/delete)

This matches the privilege system defined in `src/lib/admin/privileges.ts`:
- System Admin privilege set includes `cohort_read`
- Ops Admin privilege set includes all cohort management privileges

## Files Modified (Frontend Only)

- `src/lib/api/cohorts.ts` - Improved error handling and messages
- `TROUBLESHOOTING_403_ERROR.md` - Updated with new error format

## Next Steps

1. **Share with Backend Team**: This guide explains what needs to be fixed
2. **Check Backend Logs**: Review backend server logs when the 403 occurs
3. **Verify Permissions**: Ensure backend matches frontend privilege expectations
4. **Update Backend Middleware**: Allow System Admin access to cohorts endpoint

## Testing After Backend Fix

Once the backend is fixed, you should be able to:
1. Access the System Admin Cohorts page without errors
2. View the list of cohorts
3. See cohort details (read-only)

## Additional Notes

The frontend is working correctly:
- PrivilegeGuard is properly restricting access
- User authentication is working
- Token storage and retrieval is functioning
- API client is making authenticated requests

The only issue is the backend authorization configuration.

