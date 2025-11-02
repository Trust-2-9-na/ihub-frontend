import React, { useEffect } from "react";
import { useAuth } from '../context/AuthContext';
import { useRouter } from "next/router";

type Role = "student" | "mentor" | "supervisor" | "admin";

interface DashboardGuardProps {
  children: React.ReactNode;
  requiredRole?: Role;
  redirectTo?: string;
}

export default function DashboardGuard({ 
  children, 
  requiredRole,
  redirectTo 
}: DashboardGuardProps) {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    // Don't redirect while loading
    if (isLoading) return;

    // If no user or token, redirect to login
    if (!user || !token) {
      window.location.href = "/auth/login";
      return;
    }

    // If specific role is required, check it
    if (requiredRole && user.role !== requiredRole) {
      // Redirect to user's appropriate dashboard
      const userDashboard = `/dashboard/${user.role.toLowerCase()}`;
      window.location.href = userDashboard;
      return;
    }

    // If custom redirect is provided, use it
    if (redirectTo) {
      window.location.href = redirectTo;
      return;
    }
  }, [user, token, requiredRole, redirectTo, router, isLoading]);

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
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  // Check role requirement
  if (requiredRole && user.role !== requiredRole) {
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
