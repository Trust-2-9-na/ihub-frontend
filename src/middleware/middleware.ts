// src/middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

type Role = "student" | "mentor" | "supervisor" | "admin";

// Define routes that require auth and their allowed roles
const protectedRoutes: { [key: string]: Role[] } = {
  "/dashboard": ["student", "mentor", "supervisor", "admin"],
  "/dashboard/admin": ["admin"],
  "/dashboard/mentor": ["mentor"],
  "/dashboard/student": ["student"],
  "/dashboard/supervisor": ["supervisor"],
  "/profile": ["student", "mentor", "supervisor", "admin"],
  "/settings": ["student", "mentor", "supervisor", "admin"],
  "/projects": ["student"],
  "/reports": ["mentor"],
  "/manage-mentors": ["supervisor"],
  "/admin/users": ["admin"],
  "/admin/cohorts": ["admin"],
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

  console.log('🔍 Middleware Debug:', {
    pathname: req.nextUrl.pathname,
    hasToken: !!token,
    hasUserCookie: !!userCookie,
    hasExpiresAt: !!expiresAtStr,
    allCookies: req.cookies.getAll().map(c => c.name),
    isStudentRoute: req.nextUrl.pathname.includes('/student/'),
    isProposalRoute: req.nextUrl.pathname.includes('/proposals')
  });

  // If no token, redirect to login
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Check if token is expired
  if (expiresAtStr) {
    try {
      const expiresAt = parseInt(expiresAtStr);
      const now = Date.now();
      if (expiresAt <= now) {
        // Token is expired, redirect to login
        return NextResponse.redirect(new URL("/login", req.url));
      }
    } catch {
      // Invalid expiration data, redirect to login
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // Get user role from cookie (since we're storing user data in cookies)
  let role: Role | undefined;
  try {
    if (userCookie) {
      const user = JSON.parse(userCookie);
      role = user.role;
      console.log('👤 User role from cookie:', role, 'User data:', { id: user.id, username: user.username, role: user.role });
    } else {
      // Fallback: try to decode token (if it contains role info)
      const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
      role = payload.role;
      console.log('👤 User role from token:', role, 'Token payload:', payload);
    }
  } catch (error) {
    console.error('❌ Error extracting role:', error);
    // Invalid token or user data, redirect to login
    return NextResponse.redirect(new URL("/login", req.url));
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
      console.log('🛡️ Checking route permission:', {
        path,
        userRole: role,
        allowedRoles: protectedRoutes[path],
        hasPermission: protectedRoutes[path].includes(role!),
        isStudentAccessingProposal: role === 'student' && req.nextUrl.pathname.includes('/proposals')
      });
      
      if (!protectedRoutes[path].includes(role!)) {
        console.log('❌ Access denied, redirecting to dashboard');
        // User doesn't have permission, redirect to their dashboard
        const userDashboard = `/dashboard/${role}`;
        return NextResponse.redirect(new URL(userDashboard, req.url));
      }
    }
  }

  // Handle root dashboard redirect
  if (req.nextUrl.pathname === "/dashboard") {
    const userDashboard = `/dashboard/${role}`;
    return NextResponse.redirect(new URL(userDashboard, req.url));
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
