import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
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
  fallbackRoute = "/login" 
}: RoleRedirectProps) {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    // Don't redirect while loading
    if (isLoading) return;

    // If no user or token, redirect to login
    if (!user || !token) {
      router.replace(fallbackRoute);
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
        router.replace(redirectTo);
        return;
      }

      // Otherwise, redirect to user's role-based dashboard
      const roleDashboard = `/dashboard/${user.role.toLowerCase()}`;
      router.replace(roleDashboard);
      return;
    }
  }, [user, token, allowedRoles, redirectTo, fallbackRoute, router, isLoading]);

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
  if (!user || !token) {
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
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role as Role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return <>{children}</>;
}
