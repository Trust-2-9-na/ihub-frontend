import React, { useEffect } from "react";
import { useAuth } from '../context/AuthContext';
import { useRouter } from "next/router";

type Role = "student" | "mentor" | "supervisor" | "admin";

interface RoleRedirectProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
  redirectTo?: string;
  fallbackRoute?: string;
}

export default function RoleRedirect({ 
  children, 
  allowedRoles, 
  redirectTo,
  fallbackRoute = "/auth/login" 
}: RoleRedirectProps) {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    // Don't redirect while still loading authentication state
    if (isLoading) return;

    // Wait a bit for auth state to stabilize (important for OAuth redirects)
    // This prevents premature redirects before ProfileCompletionGuard can show its modal
    const authCheckTimeout = setTimeout(() => {
      // If no user or token after a brief stabilization period, redirect to login
      if (!user || !token) {
        window.location.href = fallbackRoute;
        return;
      }

      // If no allowed roles specified, allow all authenticated users
      if (!allowedRoles || allowedRoles.length === 0) {
        return;
      }

      // Check if user's role is allowed
      if (!allowedRoles.includes(user.role as Role)) {
        // If specific redirect is provided, use it
        if (redirectTo) {
          window.location.href = redirectTo;
          return;
        }

        // Otherwise, redirect to user's role-based dashboard
        const roleDashboard = `/dashboard/${user.role.toLowerCase()}`;
        window.location.href = roleDashboard;
      }
    }, 1000); // Wait 1 second for auth state to stabilize

    return () => clearTimeout(authCheckTimeout);
  }, [user, token, isLoading, allowedRoles, redirectTo, fallbackRoute, router]);

  // Show loading state while authentication is loading or while redirecting
  if (isLoading || !user || !token) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Check if user's role is allowed
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role as Role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return <>{children}</>;
}
