// src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decodeJWTPayload } from "../lib/utils/jwtDecoder";

type Role = "student" | "mentor" | "supervisor" | "admin";

// Define routes that require auth and their allowed roles
const protectedRoutes: { [key: string]: Role[] } = {
  "/dashboard": ["student", "mentor", "supervisor", "admin"],
  "/dashboard/admin": ["admin"],
  "/dashboard/admin/system": ["admin"],
  "/dashboard/admin/operations": ["admin"],
  "/dashboard/mentor": ["mentor"],
  "/dashboard/student": ["student"],
  "/dashboard/supervisor": ["supervisor"],
  "/profile": ["student", "mentor", "supervisor", "admin"],
  "/settings": ["student", "mentor", "supervisor", "admin"],
  "/projects": ["student"],
  "/reports": ["mentor"],
  "/manage-mentors": ["supervisor"],
  "/dashboard/admin/users": ["admin"],
  "/dashboard/admin/cohorts": ["admin"],
  "/messages": ["student", "mentor", "supervisor", "admin"],
  "/notifications": ["student", "mentor", "supervisor", "admin"],
  
  // Student-specific routes
  "/dashboard/student/application": ["student"],
  "/dashboard/student/proposals": ["student"],
  "/dashboard/student/submitted-proposals": ["student"],
  "/dashboard/student/drafts": ["student"],
  "/dashboard/student/cohort": ["student"],
  
  // Mentor-specific routes
  "/dashboard/mentor/students": ["mentor"],
  
  // Supervisor-specific routes
  "/dashboard/supervisor/cohorts": ["supervisor"],
  "/dashboard/supervisor/proposals": ["supervisor"],
  "/dashboard/supervisor/review-feedback": ["supervisor"],
  "/dashboard/supervisor/windows": ["supervisor"],
  
  // Admin-specific routes
  "/dashboard/admin/submission-windows": ["admin"],
};

// Routes that should redirect to role-specific dashboards
const roleSpecificRoutes = [
  "/dashboard/admin",
  "/dashboard/mentor", 
  "/dashboard/student",
  "/dashboard/supervisor"
];

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const token = req.cookies.get("token")?.value;
  const userCookie = req.cookies.get("user")?.value;
  const expiresAtStr = req.cookies.get("token_expires_at")?.value;

  // Debug logging (can be removed in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('🔍 Middleware Debug:', {
      pathname: req.nextUrl.pathname,
      hasToken: !!token,
      hasUserCookie: !!userCookie,
      hasExpiresAt: !!expiresAtStr
    });
  }

  // If no token, redirect to login
  if (!token) {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  // Check if token is expired
  if (expiresAtStr) {
    try {
      const expiresAt = parseInt(expiresAtStr);
      const now = Date.now();
      if (expiresAt <= now) {
        // Token is expired, redirect to login
        return NextResponse.redirect(new URL("/auth/login", req.url));
      }
    } catch {
      // Invalid expiration data, redirect to login
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }
  }

  // Get user role and adminType from cookie (since we're storing user data in cookies)
  let role: Role | undefined;
  let adminType: string | undefined;
  try {
    if (userCookie) {
      const user = JSON.parse(userCookie);
      role = user.role;
      adminType = user.adminType;
      console.log('👤 User role from cookie:', role, 'AdminType:', adminType, 'User data:', { id: user.id, username: user.username, role: user.role, adminType: user.adminType });
    } else {
      // Fallback: try to decode token (if it contains role info)
      console.log('🔍 Attempting to decode token:', token.substring(0, 20) + '...');
      const parsedPayload = decodeJWTPayload(token);
      if (!parsedPayload) {
        console.error('❌ Failed to decode token payload');
        throw new Error('Invalid token format');
      }
      
      role = parsedPayload.role;
      adminType = parsedPayload.admin_type;
      console.log('👤 User role from token:', role, 'AdminType:', adminType, 'Token payload:', parsedPayload);
    }
  } catch (error) {
    console.error('❌ Error extracting role:', error);
    // Invalid token or user data, redirect to login
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  // Handle role-specific dashboard routes
  if (roleSpecificRoutes.includes(req.nextUrl.pathname)) {
    const requiredRole = req.nextUrl.pathname.split("/")[2] as Role;
    
    if (role !== requiredRole) {
      // Redirect to user's appropriate dashboard
      const userDashboard = `/dashboard/${role}`;
      return NextResponse.redirect(new URL(userDashboard, req.url));
    }
  }

  // Handle admin-specific dashboard routes
  if (role === 'admin') {
    // If accessing /dashboard/admin, redirect based on adminType
    if (req.nextUrl.pathname === '/dashboard/admin') {
      if (adminType === 'SystemAdmin') {
        return NextResponse.redirect(new URL('/dashboard/admin/system', req.url));
      } else if (adminType === 'OpsAdmin') {
        return NextResponse.redirect(new URL('/dashboard/admin/operations', req.url));
      } else {
        // Default to operations admin if adminType not specified
        return NextResponse.redirect(new URL('/dashboard/admin/operations', req.url));
      }
    }
    
    // Check admin-specific route permissions
    if (req.nextUrl.pathname.startsWith('/dashboard/admin/system')) {
      if (adminType !== 'SystemAdmin') {
        // Non-system admin trying to access system admin routes
        return NextResponse.redirect(new URL('/dashboard/admin/operations', req.url));
      }
    }
  }

  // Check route permissions
  for (const path in protectedRoutes) {
    if (req.nextUrl.pathname.startsWith(path)) {
        // Debug logging for route permission checks
        if (process.env.NODE_ENV === 'development') {
          console.log('🛡️ Checking route permission:', {
            path,
            userRole: role,
            allowedRoles: protectedRoutes[path],
            hasPermission: protectedRoutes[path].includes(role!)
          });
        }
      
      if (!protectedRoutes[path].includes(role!)) {
        if (process.env.NODE_ENV === 'development') {
          console.log('❌ Access denied, redirecting to dashboard');
        }
        // User doesn't have permission, redirect to their dashboard
        const userDashboard = `/dashboard/${role}`;
        return NextResponse.redirect(new URL(userDashboard, req.url));
      } else {
        if (process.env.NODE_ENV === 'development') {
          console.log('✅ Access granted for path:', path);
        }
        return NextResponse.next();
      }
    }
  }
  
  // If no route matched, log it
  if (process.env.NODE_ENV === 'development') {
    console.log('⚠️ No protected route matched for:', req.nextUrl.pathname);
  }

  // Handle root dashboard redirect
  if (req.nextUrl.pathname === "/dashboard") {
    if (role === 'admin') {
      // For admin users, redirect based on adminType
      if (adminType === 'SystemAdmin') {
        return NextResponse.redirect(new URL('/dashboard/admin/system', req.url));
      } else if (adminType === 'OpsAdmin') {
        return NextResponse.redirect(new URL('/dashboard/admin/operations', req.url));
      } else {
        // Default to operations admin if adminType not specified
        return NextResponse.redirect(new URL('/dashboard/admin/operations', req.url));
      }
    } else {
      // For non-admin users, redirect to role-specific dashboard
      const userDashboard = `/dashboard/${role}`;
      return NextResponse.redirect(new URL(userDashboard, req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/projects/:path*",
    "/reports/:path*",
    "/manage-mentors/:path*",
    "/admin/:path*",
    "/messages/:path*",
    "/notifications/:path*"
  ],
};
