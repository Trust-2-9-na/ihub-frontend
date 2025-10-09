import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { hasPrivilege, canPerformAction } from '../../lib/admin/privileges';

interface PrivilegeGuardProps {
  children: React.ReactNode;
  privilegeId?: string;
  resource?: string;
  action?: string;
  fallback?: React.ReactNode;
  requireSystemAdmin?: boolean;
  requireOpsAdmin?: boolean;
}

export default function PrivilegeGuard({
  children,
  privilegeId,
  resource,
  action,
  fallback = null,
  requireSystemAdmin = false,
  requireOpsAdmin = false,
}: PrivilegeGuardProps) {
  const { user } = useAuth();

  if (!user || user.role !== 'admin') {
    return fallback;
  }

  // Check admin type requirements
  if (requireSystemAdmin && user.adminType !== 'SystemAdmin') {
    return fallback;
  }

  if (requireOpsAdmin && user.adminType !== 'OpsAdmin') {
    return fallback;
  }

  // If specific privilegeId is provided
  if (privilegeId) {
    if (hasPrivilege(user, privilegeId)) {
      return <>{children}</>;
    }
  }
  // If resource and action are provided for granular control
  else if (resource && action) {
    if (canPerformAction(user, resource, action)) {
      return <>{children}</>;
    }
  }
  // If no specific privilege/resource/action is provided, but user is admin, allow access
  else if (user.role === 'admin') {
    return <>{children}</>;
  }

  return fallback;
}
