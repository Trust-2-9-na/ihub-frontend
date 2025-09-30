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

  console.log('🔍 Middleware check for:', req.nextUrl.pathname);
  console.log('🍪 Cookies found:', {
    hasToken: !!token,
    hasUser: !!userCookie,
    hasExpiresAt: !!expiresAtStr,
    allCookies: req.cookies.getAll().map(c => c.name)
  });

  // If no token, redirect to login
  if (!token) {
    console.log('❌ No token found, redirecting to login');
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
    } else {
      // Fallback: try to decode token (if it contains role info)
      const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
      role = payload.role;
    }
  } catch {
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
      if (!protectedRoutes[path].includes(role!)) {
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
    "/admin/:path*"
  ],
};
