import { useRouter } from "next/router";
import { useAuth } from '../../context/AuthContext';

type Role = "student" | "mentor" | "supervisor" | "admin";

export const getRoleDashboard = (role: Role): string => {
  return `/dashboard/${role.toLowerCase()}`;
};

export const getRoleSpecificRoutes = (role: Role): string[] => {
  const baseRoutes = ["/profile", "/settings"];
  
  switch (role) {
    case "student":
      return [...baseRoutes, "/projects"];
    case "mentor":
      return [...baseRoutes, "/reports"];
    case "supervisor":
      return [...baseRoutes, "/manage-mentors"];
    case "admin":
      return [...baseRoutes, "/admin/users"];
    default:
      return baseRoutes;
  }
};

export const isRouteAllowedForRole = (pathname: string, role: Role): boolean => {
  const allowedRoutes = getRoleSpecificRoutes(role);
  const roleDashboard = getRoleDashboard(role);
  
  // Allow role-specific dashboard
  if (pathname === roleDashboard) return true;
  
  // Check if route is in allowed routes
  return allowedRoutes.some(route => pathname.startsWith(route));
};

export const redirectToRoleDashboard = (role: Role, router: any): void => {
  const dashboard = getRoleDashboard(role);
  if (typeof window !== 'undefined') {
    window.location.href = dashboard;
  } else {
    router.replace(dashboard);
  }
};

export const handlePostLoginRedirect = (user: any, router: any, returnUrl?: string): void => {
  // If there's a return URL and it's allowed for the user's role, use it
  if (returnUrl && isRouteAllowedForRole(returnUrl, user.role)) {
    if (typeof window !== 'undefined') {
      window.location.href = returnUrl;
    } else {
      router.replace(returnUrl);
    }
    return;
  }
  
  // Otherwise, redirect to user's role-specific dashboard
  redirectToRoleDashboard(user.role, router);
};

export const getUnauthorizedRedirect = (role: Role): string => {
  return getRoleDashboard(role);
};
