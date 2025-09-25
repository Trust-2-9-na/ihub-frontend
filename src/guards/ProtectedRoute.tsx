// guards/ProtectedRoute.tsx
import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/router";
import React from "react";

// Define or import the Role type
type Role = string; // Replace with your actual Role type if available

export default function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: Role[] }) {
  const { user } = useAuth();
  const router = useRouter();

  if (!user || (allowedRoles && !allowedRoles.includes(user.role!))) {
    if (typeof window !== "undefined") router.replace("/login");
    return null;
  }

  return <>{children}</>;
}
