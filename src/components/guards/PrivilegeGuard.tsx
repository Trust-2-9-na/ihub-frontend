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

  // System Admins have full access to user management and read-only access to other features
  if (user.adminType === 'SystemAdmin') {
    // If requireSystemAdmin is true and no specific privilegeId, allow access
    if (requireSystemAdmin && !privilegeId) {
      return <>{children}</>;
    }
    // System Admin can access user management (CRUD) and read-only cohorts/submission windows
    if (privilegeId === 'user_read' || privilegeId === 'user_create' || privilegeId === 'user_update' || privilegeId === 'user_delete') {
      return <>{children}</>;
    }
    if (privilegeId === 'cohort_read' || privilegeId === 'submission_windows') {
      return <>{children}</>;
    }
    // System Admin has full access to admin management and system settings
    if (privilegeId === 'admin_create' || privilegeId === 'admin_read' || privilegeId === 'admin_update' || privilegeId === 'admin_delete' || privilegeId === 'admin_privileges') {
      return <>{children}</>;
    }
    if (privilegeId === 'system_settings' || privilegeId === 'analytics_view' || privilegeId === 'analytics_export') {
      return <>{children}</>;
    }
    // System Admin has access to system admin dashboard
    if (privilegeId === 'system_admin_access') {
      return <>{children}</>;
    }
  }

  // Operations Admins have access to cohort management, proposal management, submission windows, and user viewing
  if (user.adminType === 'OpsAdmin') {
    // If requireOpsAdmin is true and no specific privilegeId, allow access
    if (requireOpsAdmin && !privilegeId) {
      return <>{children}</>;
    }
    // Operations Admin can access user viewing, cohort management, proposal management, submission windows
    if (privilegeId === 'user_read') {
      return <>{children}</>;
    }
    if (privilegeId === 'cohort_read' || privilegeId === 'cohort_create' || privilegeId === 'cohort_update' || privilegeId === 'cohort_delete') {
      return <>{children}</>;
    }
    if (privilegeId === 'proposal_read' || privilegeId === 'proposal_update' || privilegeId === 'proposal_approve' || privilegeId === 'proposal_reject') {
      return <>{children}</>;
    }
    if (privilegeId === 'submission_windows') {
      return <>{children}</>;
    }
    // Operations Admin has access to analytics view and notifications
    if (privilegeId === 'analytics_view' || privilegeId === 'notifications_send') {
      return <>{children}</>;
    }
    // Handle ops_admin_access privilege
    if (privilegeId === 'ops_admin_access') {
      return <>{children}</>;
    }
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
