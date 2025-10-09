export interface User {
  id: string;
  username: string;
  email: string;
  role: "student" | "mentor" | "supervisor" | "admin";
  firstName: string;
  lastName: string;
  phone?: string;
  department?: string;
  school?: string;
  program?: string;
  yearOfStudy?: string;
  organization?: string;
  expertise?: string;
  yearsExp?: number;
  status: "active" | "disabled" | "pending";
  createdAt: string;
  lastLogin?: string;
  image?: string;
  // Admin-specific fields
  adminType?: AdminType;
  privileges?: AdminPrivilege[];
  createdBy?: string; // ID of admin who created this user
}

export type UserRole = "student" | "mentor" | "supervisor" | "admin";
export type UserStatus = "active" | "disabled" | "pending";
export type AdminType = "SystemAdmin" | "OpsAdmin";

// Admin Privilege System
export interface AdminPrivilege {
  id: string;
  name: string;
  description: string;
  category: PrivilegeCategory;
  resource: string;
  actions: string[];
}

export type PrivilegeCategory =
  | "user_management"
  | "cohort_management"
  | "proposal_management"
  | "system_settings"
  | "admin_management"
  | "analytics"
  | "notifications";

export interface AdminPrivilegeSet {
  id: string;
  name: string;
  description: string;
  privileges: AdminPrivilege[];
  isDefault: boolean;
}

// Admin Hierarchy
export interface AdminHierarchy {
  id: string;
  adminId: string;
  parentAdminId?: string; // Who created this admin
  level: number; // 0 = SystemAdmin, 1 = OpsAdmin created by SystemAdmin
  createdAt: string;
  createdBy: string;
}

// Admin Activity Log
export interface AdminActivityLog {
  id: string;
  adminId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, any>;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface UserStats {
  total: number;
  students: number;
  mentors: number;
  supervisors: number;
  active: number;
  pending: number;
  disabled: number;
}

export interface UserFilters {
  searchTerm: string;
  roleFilter: "all" | UserRole;
  statusFilter: "all" | UserStatus;
}
