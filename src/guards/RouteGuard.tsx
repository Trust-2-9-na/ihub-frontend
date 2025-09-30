import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/router";

type Role = "student" | "mentor" | "supervisor" | "admin";

interface RouteGuardProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
  requireAuth?: boolean;
  redirectTo?: string;
  fallbackRoute?: string;
}

export default function RouteGuard({ 
  children, 
  allowedRoles, 
  requireAuth = true,
  redirectTo,
  fallbackRoute = "/login" 
}: RouteGuardProps) {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    console.log('🛡️ RouteGuard check:', {
      isLoading,
      hasUser: !!user,
      hasToken: !!token,
      userRole: user?.role,
      requireAuth,
      allowedRoles
    });

    // Don't redirect while loading
    if (isLoading) {
      console.log('⏳ Still loading, waiting...');
      return;
    }

    // If authentication is required but user is not logged in
    if (requireAuth && (!user || !token)) {
      console.log('❌ Authentication required but user not logged in, redirecting to login');
      router.replace(fallbackRoute);
      return;
    }

    // If user is logged in but no roles are specified, allow access
    if (!allowedRoles || allowedRoles.length === 0) {
      console.log('✅ No role restrictions, allowing access');
      return;
    }

    // Check if user's role is allowed
    if (!allowedRoles.includes(user?.role as Role)) {
      console.log('❌ User role not allowed, redirecting');
      // If specific redirect is provided, use it
      if (redirectTo) {
        router.replace(redirectTo);
        return;
      }

      // Otherwise, redirect to user's role-based dashboard
      if (user) {
        const roleDashboard = `/dashboard/${user.role.toLowerCase()}`;
        router.replace(roleDashboard);
      } else {
        router.replace(fallbackRoute);
      }
      return;
    }

    console.log('✅ Access granted');
  }, [user, token, allowedRoles, requireAuth, redirectTo, fallbackRoute, router, isLoading]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show loading state while redirecting
  if (requireAuth && (!user || !token)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  // Check if user's role is allowed
  if (allowedRoles && allowedRoles.length > 0 && user && !allowedRoles.includes(user.role as Role)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
