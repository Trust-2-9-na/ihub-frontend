// guards/ProtectedRoute.tsx
import { Role, useAuth } from "../context/AuthContext";
import { useRouter } from "next/router";
import React from "react";


export default function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: Role[] }) {
  const { user } = useAuth();
  const router = useRouter();

  if (!user || (allowedRoles && !allowedRoles.includes(user.role!))) {
    if (typeof window !== "undefined") router.replace("/login");
    return null;
  }

  return <>{children}</>;
}
