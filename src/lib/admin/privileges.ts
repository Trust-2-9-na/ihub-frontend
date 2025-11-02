import { AdminPrivilege, AdminPrivilegeSet, PrivilegeCategory, User } from '../../types/user';

// Define all available privileges
export const ADMIN_PRIVILEGES: AdminPrivilege[] = [
  // User Management Privileges
  {
    id: 'user_create',
    name: 'Create Users',
    description: 'Create new user accounts',
    category: 'user_management',
    resource: 'users',
    actions: ['create']
  },
  {
    id: 'user_read',
    name: 'View Users',
    description: 'View user information and lists',
    category: 'user_management',
    resource: 'users',
    actions: ['read']
  },
  {
    id: 'user_update',
    name: 'Update Users',
    description: 'Update user information and status',
    category: 'user_management',
    resource: 'users',
    actions: ['update']
  },
  {
    id: 'user_delete',
    name: 'Delete Users',
    description: 'Delete user accounts',
    category: 'user_management',
    resource: 'users',
    actions: ['delete']
  },
  {
    id: 'user_export',
    name: 'Export User Data',
    description: 'Export user data and reports',
    category: 'user_management',
    resource: 'users',
    actions: ['export']
  },

  // Cohort Management Privileges
  {
    id: 'cohort_create',
    name: 'Create Cohorts',
    description: 'Create new cohorts',
    category: 'cohort_management',
    resource: 'cohorts',
    actions: ['create']
  },
  {
    id: 'cohort_read',
    name: 'View Cohorts',
    description: 'View cohort information and lists',
    category: 'cohort_management',
    resource: 'cohorts',
    actions: ['read']
  },
  {
    id: 'cohort_update',
    name: 'Update Cohorts',
    description: 'Update cohort information and settings',
    category: 'cohort_management',
    resource: 'cohorts',
    actions: ['update']
  },
  {
    id: 'cohort_delete',
    name: 'Delete Cohorts',
    description: 'Delete cohorts',
    category: 'cohort_management',
    resource: 'cohorts',
    actions: ['delete']
  },
  {
    id: 'cohort_assign_supervisor',
    name: 'Assign Supervisors',
    description: 'Assign supervisors to cohorts',
    category: 'cohort_management',
    resource: 'cohorts',
    actions: ['assign_supervisor']
  },

  // Proposal Management Privileges
  {
    id: 'proposal_review',
    name: 'Review Proposals',
    description: 'Review and approve/reject proposals',
    category: 'proposal_management',
    resource: 'proposals',
    actions: ['review', 'approve', 'reject']
  },
  {
    id: 'proposal_read',
    name: 'View Proposals',
    description: 'View proposal information and lists',
    category: 'proposal_management',
    resource: 'proposals',
    actions: ['read']
  },
  {
    id: 'proposal_assign_mentor',
    name: 'Assign Mentors',
    description: 'Assign mentors to students',
    category: 'proposal_management',
    resource: 'proposals',
    actions: ['assign_mentor']
  },

  // System Settings Privileges
  {
    id: 'system_settings',
    name: 'System Settings',
    description: 'Manage system-wide settings and configurations',
    category: 'system_settings',
    resource: 'system',
    actions: ['read', 'update']
  },
  {
    id: 'submission_windows',
    name: 'Submission Windows',
    description: 'Manage proposal submission windows',
    category: 'system_settings',
    resource: 'submission_windows',
    actions: ['create', 'read', 'update', 'delete']
  },

  // Admin Management Privileges
  {
    id: 'admin_create',
    name: 'Create Admins',
    description: 'Create new admin accounts',
    category: 'admin_management',
    resource: 'admins',
    actions: ['create']
  },
  {
    id: 'admin_read',
    name: 'View Admins',
    description: 'View admin information and lists',
    category: 'admin_management',
    resource: 'admins',
    actions: ['read']
  },
  {
    id: 'admin_update',
    name: 'Update Admins',
    description: 'Update admin information and privileges',
    category: 'admin_management',
    resource: 'admins',
    actions: ['update']
  },
  {
    id: 'admin_delete',
    name: 'Delete Admins',
    description: 'Delete admin accounts',
    category: 'admin_management',
    resource: 'admins',
    actions: ['delete']
  },
  {
    id: 'admin_privileges',
    name: 'Manage Privileges',
    description: 'Assign and manage admin privileges',
    category: 'admin_management',
    resource: 'admin_privileges',
    actions: ['read', 'update']
  },

  // Analytics Privileges
  {
    id: 'analytics_view',
    name: 'View Analytics',
    description: 'View system analytics and reports',
    category: 'analytics',
    resource: 'analytics',
    actions: ['read']
  },
  {
    id: 'analytics_export',
    name: 'Export Analytics',
    description: 'Export analytics data and reports',
    category: 'analytics',
    resource: 'analytics',
    actions: ['export']
  },

  // Notifications Privileges
  {
    id: 'notifications_send',
    name: 'Send Notifications',
    description: 'Send system-wide notifications',
    category: 'notifications',
    resource: 'notifications',
    actions: ['create', 'send']
  },
  {
    id: 'notifications_manage',
    name: 'Manage Notifications',
    description: 'Manage notification templates and settings',
    category: 'notifications',
    resource: 'notifications',
    actions: ['read', 'update', 'delete']
  }
];

// Pre-defined privilege sets for different admin types
export const ADMIN_PRIVILEGE_SETS: AdminPrivilegeSet[] = [
  {
    id: 'system_admin_full',
    name: 'System Admin (Full Access)',
    description: 'Complete system access with all privileges - manages user accounts, read-only cohorts and submission windows',
    privileges: ADMIN_PRIVILEGES.filter(p => 
      // System Admin: User management (CRUD), read-only cohorts, read-only submission windows
      p.category === 'user_management' ||
      p.id === 'cohort_read' ||
      p.id === 'submission_windows' ||
      p.category === 'admin_management' ||
      p.category === 'system_settings' ||
      p.category === 'analytics' ||
      p.category === 'notifications'
    ),
    isDefault: true
  },
  {
    id: 'ops_admin_standard',
    name: 'Operations Admin (Standard)',
    description: 'Operations admin with full cohort and proposal management privileges',
    privileges: ADMIN_PRIVILEGES.filter(p => 
      // Operations Admin: Full cohort management, proposal management, submission windows management, view users
      p.category === 'cohort_management' ||
      p.category === 'proposal_management' ||
      p.id === 'submission_windows' ||
      p.id === 'user_read' ||
      p.id === 'analytics_view' ||
      p.id === 'notifications_send'
    ),
    isDefault: true
  },
  {
    id: 'ops_admin_limited',
    name: 'Operations Admin (Limited)',
    description: 'Limited operations admin with basic privileges',
    privileges: ADMIN_PRIVILEGES.filter(p => 
      p.category === 'cohort_management' && p.id !== 'cohort_delete' ||
      p.category === 'proposal_management' ||
      p.id === 'submission_windows' ||
      p.id === 'user_read' ||
      p.id === 'analytics_view'
    ),
    isDefault: false
  }
];

// Utility functions for privilege management
export function hasPrivilege(user: User, privilegeId: string): boolean {
  if (!user.privileges) return false;
  return user.privileges.some(privilege => privilege.id === privilegeId);
}

export function canPerformAction(user: User, resource: string, action: string): boolean {
  if (!user.privileges) return false;
  return user.privileges.some(privilege => 
    privilege.resource === resource && privilege.actions.includes(action)
  );
}

export function getPrivilegesByCategory(category: PrivilegeCategory): AdminPrivilege[] {
  return ADMIN_PRIVILEGES.filter(privilege => privilege.category === category);
}

export function isSystemAdmin(user: User): boolean {
  return user.role === 'admin' && user.adminType === 'SystemAdmin';
}

export function isOpsAdmin(user: User): boolean {
  return user.role === 'admin' && user.adminType === 'OpsAdmin';
}

export function canCreateAdmins(user: User): boolean {
  return isSystemAdmin(user) && hasPrivilege(user, 'admin_create');
}

export function canManagePrivileges(user: User): boolean {
  return isSystemAdmin(user) && hasPrivilege(user, 'admin_privileges');
}

export function getDefaultPrivileges(adminType: 'SystemAdmin' | 'OpsAdmin'): AdminPrivilege[] {
  const privilegeSet = ADMIN_PRIVILEGE_SETS.find(set => 
    (adminType === 'SystemAdmin' && set.id === 'system_admin_full') ||
    (adminType === 'OpsAdmin' && set.id === 'ops_admin_standard')
  );
  return privilegeSet?.privileges || [];
}
