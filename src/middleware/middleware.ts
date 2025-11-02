// src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decodeJWTPayload } from "../lib/utils/jwtDecoder";
import { isProfileComplete } from "../lib/utils/profileCompletion";

type Role = "student" | "mentor" | "supervisor" | "admin";

// Define routes that require auth and their allowed roles
const protectedRoutes: { [key: string]: Role[] } = {





  // Note: /dashboard is handled explicitly below, not in this object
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
  



  // System Admin routes
  "/dashboard/admin/system/users": ["admin"],
  "/dashboard/admin/system/cohorts": ["admin"],
  "/dashboard/admin/system/submission-windows": ["admin"],
  



  // Operations Admin routes
  "/dashboard/admin/operations/users": ["admin"],
  "/dashboard/admin/operations/cohorts": ["admin"],
  "/dashboard/admin/operations/proposals": ["admin"],
  "/dashboard/admin/operations/submission-windows": ["admin"],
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
  const sessionId = req.cookies.get("session_id")?.value; // Backend HttpOnly cookie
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




  // If no token, do not block navigation; client-side guards + API protection will enforce auth.
  // If a backend session cookie exists, proceed as well. This enables per-tab isolation using sessionStorage.
  if (!token) {
    if (process.env.NODE_ENV === 'development') {
      console.log('🟡 No token cookie; allowing client-side guard to handle auth');
    }
    return NextResponse.next();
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

    } else {

      // Fallback: try to decode token (if it contains role info)
      console.log('🔍 Attempting to decode token:', token.substring(0, 20) + '...');
      const parsedPayload = decodeJWTPayload(token);

      if (!parsedPayload) {
        throw new Error('Invalid token format');
      }
      
      role = parsedPayload.role;
      adminType = parsedPayload.admin_type;
    }

    // Normalize role to handle case variations and different role formats
    if (role) {
      const normalizedRole = role.toLowerCase();

      if (normalizedRole === 'systemadmin' || normalizedRole === 'opsadmin') {
        role = 'admin';

        // Set adminType based on the original role if it wasn't already set
        if (!adminType) {
          adminType = normalizedRole === 'systemadmin' ? 'SystemAdmin' : 'OpsAdmin';
        }

      } else if (['student', 'mentor', 'supervisor', 'admin'].includes(normalizedRole)) {
        role = normalizedRole as Role;
      } else {
        throw new Error('Invalid user role');
      }
    }

  } catch (error) {
    
    // Invalid token or user data, redirect to login
    return NextResponse.redirect(new URL("/auth/login", req.url));

  }

  // Check profile completion for dashboard routes (except profile-completion page itself)
  if (req.nextUrl.pathname.startsWith('/dashboard') && req.nextUrl.pathname !== '/profile-completion') {
    try {
      if (userCookie) {
        const user = JSON.parse(userCookie);
        
        // Check if profile is complete
        if (!isProfileComplete(user)) {
          if (process.env.NODE_ENV === 'development') {
            console.log('⚠️ Profile incomplete, redirecting to profile completion page');
          }
          return NextResponse.redirect(new URL("/profile-completion", req.url));
        }
      }
    } catch (error) {
      // If we can't parse user data, let the route guards handle it
      console.error('Error checking profile completion:', error);
    }
  }

  // Handle admin-specific dashboard routes FIRST (before general route checks)
  if (role === 'admin') {

    // If accessing /dashboard/admin, redirect based on adminType
    if (req.nextUrl.pathname === '/dashboard/admin') {
      if (process.env.NODE_ENV === 'development') {
        console.log('🔄 Admin accessing /dashboard/admin, adminType:', adminType);
      }
      
      if (adminType === 'SystemAdmin') {

        // Redirect to system admin dashboard
        return NextResponse.redirect(new URL('/dashboard/admin/system', req.url));

      } else if (adminType === 'OpsAdmin') {

        // Redirect to operations admin dashboard        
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

  // Handle role-specific dashboard routes
  if (roleSpecificRoutes.includes(req.nextUrl.pathname)) {
    const requiredRole = req.nextUrl.pathname.split("/")[2] as Role;
    
    if (role !== requiredRole) {
      // Redirect to user's appropriate dashboard
      const userDashboard = `/dashboard/${role}`;
      return NextResponse.redirect(new URL(userDashboard, req.url));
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
    if (process.env.NODE_ENV === 'development') {
      console.log('🏠 Handling /dashboard redirect for role:', role, 'adminType:', adminType);
      console.log('🏠 User cookie data:', userCookie ? JSON.parse(userCookie) : 'No user cookie');
    }
    
    if (role === 'admin') {
      // For admin users, redirect based on adminType
      let adminDashboard = '/dashboard/admin/operations'; // Default to operations
      
      if (adminType === 'SystemAdmin') {
        adminDashboard = '/dashboard/admin/system';
        console.log('👑 SystemAdmin detected, redirecting to system dashboard');
      } else if (adminType === 'OpsAdmin') {
        adminDashboard = '/dashboard/admin/operations';
        console.log('👑 OpsAdmin detected, redirecting to operations dashboard');
      } else {
        // If adminType is not set, try to infer from username or other data
        console.log('⚠️ AdminType not set, defaulting to operations admin');
        console.log('⚠️ Available user data:', userCookie ? JSON.parse(userCookie) : 'No user data');
      }
      
      if (process.env.NODE_ENV === 'development') {
        console.log('👑 Final redirect URL:', adminDashboard);
      }
      
      const redirectUrl = new URL(adminDashboard, req.url);
      console.log('🔄 Redirecting to:', redirectUrl.toString());
      return NextResponse.redirect(redirectUrl);
    } else {
      // For non-admin users, redirect to role-specific dashboard
      const userDashboard = `/dashboard/${role}`;
      
      if (process.env.NODE_ENV === 'development') {
        console.log('👤 Redirecting user to:', userDashboard);
      }
      
      const redirectUrl = new URL(userDashboard, req.url);
      console.log('🔄 Redirecting to:', redirectUrl.toString());
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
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
