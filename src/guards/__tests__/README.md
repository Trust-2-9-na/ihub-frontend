# Navigation Guards System

A comprehensive role-based navigation and routing system for the IHMS frontend application.

## Overview

The navigation guards system ensures that users are automatically redirected to appropriate pages based on their roles and authentication status. This prevents unauthorized access and provides a seamless user experience.

## Components

### 1. RouteGuard.tsx
A flexible guard component that can be used for any page requiring role-based protection.

```tsx
<RouteGuard allowedRoles={["student"]} requireAuth={true}>
  <YourPageComponent />
</RouteGuard>
```

**Props:**
- `allowedRoles`: Array of roles that can access the page
- `requireAuth`: Whether authentication is required (default: true)
- `redirectTo`: Custom redirect URL
- `fallbackRoute`: Fallback route for unauthorized users (default: "/login")

### 2. RoleRedirect.tsx
A specialized guard for role-based redirects with more granular control.

```tsx
<RoleRedirect allowedRoles={["mentor", "supervisor"]}>
  <YourPageComponent />
</RoleRedirect>
```

### 3. DashboardGuard.tsx
Specifically designed for dashboard pages with role-specific requirements.

```tsx
<DashboardGuard requiredRole="admin">
  <AdminDashboard />
</DashboardGuard>
```

## Middleware Integration

The `middleware.ts` file handles server-side route protection and automatic redirects:

### Protected Routes
- `/dashboard` - All authenticated users
- `/dashboard/admin` - Admin only
- `/dashboard/mentor` - Mentor only
- `/dashboard/student` - Student only
- `/dashboard/supervisor` - Supervisor only
- `/profile` - All authenticated users
- `/projects` - Students only
- `/reports` - Mentors only
- `/manage-mentors` - Supervisors only
- `/admin/users` - Admins only

### Automatic Redirects
- Root `/dashboard` → User's role-specific dashboard
- Wrong role access → User's appropriate dashboard
- Unauthenticated access → Login page

## Utility Functions

### redirects.ts
Contains helper functions for navigation logic:

- `getRoleDashboard(role)`: Get dashboard path for a role
- `getRoleSpecificRoutes(role)`: Get allowed routes for a role
- `isRouteAllowedForRole(pathname, role)`: Check if route is allowed
- `redirectToRoleDashboard(role, router)`: Redirect to role dashboard
- `handlePostLoginRedirect(user, router, returnUrl)`: Handle post-login redirects

## Usage Examples

### Protecting a Student-Only Page
```tsx
// pages/projects/index.tsx
import RouteGuard from "../../guards/RouteGuard";

export default function ProjectsPage() {
  return (
    <RouteGuard allowedRoles={["student"]}>
      <DashboardLayout>
        <h1>My Projects</h1>
      </DashboardLayout>
    </RouteGuard>
  );
}
```

### Protecting an Admin-Only Page
```tsx
// pages/admin/users/index.tsx
import RouteGuard from "../../../guards/RouteGuard";

export default function AdminUsersPage() {
  return (
    <RouteGuard allowedRoles={["admin"]}>
      <DashboardLayout>
        <h1>User Management</h1>
      </DashboardLayout>
    </RouteGuard>
  );
}
```

### Multi-Role Access
```tsx
// pages/profile/index.tsx
import RoleRedirect from "../../guards/RoleRedirect";

export default function ProfilePage() {
  return (
    <RoleRedirect allowedRoles={["student", "mentor", "supervisor", "admin"]}>
      <DashboardLayout>
        <UserProfile />
      </DashboardLayout>
    </RoleRedirect>
  );
}
```

## Role-Based Routing Flow

1. **User Access**: User tries to access a protected route
2. **Authentication Check**: Middleware checks for valid token
3. **Role Verification**: User's role is extracted from cookies/token
4. **Route Permission**: Check if user's role is allowed for the route
5. **Redirect Decision**:
   - If unauthorized → Redirect to login
   - If wrong role → Redirect to user's dashboard
   - If authorized → Allow access

## Home Page Auto-Redirect

The home page (`/`) automatically redirects logged-in users to their role-specific dashboard:

```tsx
useEffect(() => {
  if (user) {
    const dashboardPath = getDashboardPath(user.role);
    router.replace(dashboardPath);
  }
}, [user, router]);
```

## Error Handling

All guards include loading states and error handling:

- **Loading State**: Shows spinner while redirecting
- **Unauthorized Access**: Graceful redirect to appropriate page
- **Network Errors**: Fallback to login page
- **Invalid Tokens**: Automatic logout and redirect

## Security Features

- **Server-Side Protection**: Middleware prevents unauthorized access
- **Client-Side Guards**: Additional protection for dynamic routes
- **Token Validation**: Automatic token verification
- **Role Verification**: Multiple layers of role checking
- **Secure Redirects**: Prevents redirect attacks

## Testing

To test the navigation guards:

1. **Login as different roles** and verify dashboard redirects
2. **Try accessing unauthorized routes** and verify redirects
3. **Test direct URL access** to protected pages
4. **Verify middleware protection** on server-side routes
5. **Test logout behavior** and redirect to home page

## Best Practices

1. **Always use guards** for protected pages
2. **Specify exact roles** rather than broad permissions
3. **Use appropriate guard type** for your use case
4. **Test all role combinations** thoroughly
5. **Keep middleware updated** with new routes
6. **Handle loading states** gracefully
7. **Provide clear error messages** for users
