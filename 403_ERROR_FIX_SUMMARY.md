# 403 Error Fix Summary

## Problem Identified

The error showed:
- **User**: System Administrator
- **Role**: systemadmin (lowercase)
- **AdminType**: undefined

The backend was sending a lowercase role "systemadmin" but not providing the `adminType` field in the JWT token. The frontend wasn't inferring the `adminType` from the role, causing `adminType` to be undefined.

## Root Cause

When a user with role "systemadmin" logged in:
1. The backend JWT token had `role: "systemadmin"` but no `admin_type` field
2. The frontend login handler didn't infer `adminType` from the lowercase role
3. When the user tried to access cohorts, the API client couldn't properly identify the user type
4. Backend returned 403 because it wasn't receiving the expected admin information

## Fixes Applied

### 1. Login Handler (`src/pages/auth/login/index.tsx`)

**Added role normalization and adminType inference:**

```typescript
// Extract and normalize role
const normalizedRole = actualData.role.toLowerCase();
let role: "student" | "mentor" | "supervisor" | "admin" = normalizedRole as any;
let adminType: "SystemAdmin" | "OpsAdmin" | undefined = userInfo.adminType;

// If adminType is undefined, infer it from the role
if (!adminType && (normalizedRole === 'systemadmin' || normalizedRole === 'opsadmin')) {
  role = 'admin';
  adminType = normalizedRole === 'systemadmin' ? 'SystemAdmin' : 'OpsAdmin';
} else if (normalizedRole === 'systemadmin' || normalizedRole === 'opsadmin') {
  role = 'admin';
}
```

**What this does:**
- If role is "systemadmin" or "opsadmin" (lowercase), sets role to "admin"
- If adminType is undefined, infers it from the normalized role
- SystemAdmin role → adminType = "SystemAdmin"
- OpsAdmin role → adminType = "OpsAdmin"

### 2. Cohorts API Error Handling (`src/lib/api/cohorts.ts`)

**Added adminType inference in error messages:**

```typescript
// Normalize the role and adminType for better error reporting
let role = tokenData?.user?.role || 'unknown';
let adminType = tokenData?.user?.adminType;
const normalizedRole = role.toLowerCase();

// If adminType is undefined but role is systemadmin or opsadmin, infer it
if (!adminType) {
  if (normalizedRole === 'systemadmin') {
    adminType = 'SystemAdmin';
    role = 'admin';
  } else if (normalizedRole === 'opsadmin') {
    adminType = 'OpsAdmin';
    role = 'admin';
  }
}
```

**What this does:**
- Provides better error messages when 403 occurs
- Shows the inferred adminType even if backend didn't provide it
- Helps with debugging permission issues

## Expected Behavior After Fix

1. **Login**: When a user with role "systemadmin" logs in, the frontend now:
   - Sets role to "admin"
   - Sets adminType to "SystemAdmin"
   - Stores this in token storage

2. **API Requests**: When making authenticated requests:
   - User role and adminType are properly logged in console
   - Backend receives proper admin information
   - Permission checks work correctly

3. **Error Messages**: If a 403 still occurs, the error message now shows:
   - User: System Administrator
   - Role: admin (normalized)
   - AdminType: SystemAdmin
   - Clear guidance on what to check

## Testing the Fix

### Steps:

1. **Clear your browser data:**
   - Open DevTools (F12)
   - Application tab → Clear storage
   - Or logout and login again

2. **Login as System Administrator:**
   - Login with System Admin credentials
   - Check browser console for login logs

3. **Check the logs:**
   Look for:
   ```
   🔐 Login - User data after normalization: { role: 'admin', adminType: 'SystemAdmin' }
   ```

4. **Try accessing cohorts:**
   - Navigate to cohorts page
   - Check console for API request logs
   - Look for: `🔑 Making authenticated request: { user, role, adminType }`

## What to Check if Still Getting 403

If you still get a 403 error, check:

1. **Browser Console Logs:**
   - Look for "🔑 Making authenticated request"
   - Verify role is "admin" and adminType is "SystemAdmin"

2. **Backend Configuration:**
   - Ensure backend endpoint `/api/admin/cohorts` exists
   - Verify backend middleware allows "admin" role access
   - Check if backend needs "SystemAdmin" in the token claims

3. **Backend Logs:**
   - Check backend server logs for authentication errors
   - Verify token is being accepted
   - Check role/permission validation logic

## Additional Changes Made

### Enhanced Logging (`src/lib/api/apiClient.ts`)

Added detailed logging for:
- Token information (user, role, adminType)
- Request details (URL, method, headers)
- Response status and errors

This helps debug API permission issues in real-time.

### Troubleshooting Guide (`TROUBLESHOOTING_403_ERROR.md`)

Created comprehensive guide covering:
- Root causes of 403 errors
- Debugging steps
- Backend configuration requirements
- Monitoring checklist

## Next Steps

1. **Test the fix:**
   - Logout and login again
   - Try accessing cohorts
   - Check console logs

2. **If still having issues:**
   - Check browser console for detailed logs
   - Review TROUBLESHOOTING_403_ERROR.md
   - Verify backend configuration
   - Contact backend team with console logs

3. **Backend Configuration:**
   - Ensure backend allows "admin" role to access cohorts
   - Check if backend needs "SystemAdmin" vs "admin" role
   - Verify JWT token contains correct claims

## Files Modified

1. `src/pages/auth/login/index.tsx` - Added adminType inference during login
2. `src/lib/api/cohorts.ts` - Added adminType inference in error handling
3. `src/lib/api/apiClient.ts` - Added detailed request/response logging
4. `TROUBLESHOOTING_403_ERROR.md` - Created troubleshooting guide
5. `403_ERROR_FIX_SUMMARY.md` - This file

## Summary

The fix ensures that when a user with role "systemadmin" logs in, the frontend properly:
- Normalizes the role to "admin"
- Infers adminType as "SystemAdmin"
- Stores this information correctly
- Sends proper admin information to backend

This should resolve the 403 error for System Administrators trying to access cohorts.

