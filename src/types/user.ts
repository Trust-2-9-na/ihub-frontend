export interface User {
  user_id: number;
  user_uuid: string;
  username: string;
  email: string;
  role: "Student" | "Mentor" | "Supervisor" | "Admin" | "SystemAdmin" | "OpsAdmin";
  is_active: boolean;
  profile: UserProfile;
  // Additional fields for different user types
  student_profile?: StudentProfile;
  mentor_profile?: MentorProfile;
  supervisor_profile?: SupervisorProfile;
  // Legacy fields for compatibility
  id?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  department?: string;
  school?: string;
  program?: string;
  yearOfStudy?: string;
  organization?: string;
  expertise?: string;
  yearsExp?: number;
  status?: "active" | "disabled" | "pending";
  createdAt?: string;
  lastLogin?: string;
  image?: string;
  // Admin-specific fields
  adminType?: AdminType;
  privileges?: AdminPrivilege[];
  createdBy?: string; // ID of admin who created this user
}

export interface UserProfile {
  profile_id?: number;
  user_id?: number;
  first_name: string;
  last_name: string;
  phone?: string;
  address?: string;
  bio?: string;
}

export interface StudentProfile {
  StudentProfileID: number;
  UserID: number;
  school: string;
  program: string;
  year_of_study: string;
}

export interface MentorProfile {
  MentorProfileID: number;
  UserID: number;
  department: string;
  organization: string;
  expertise: string;
  years_exp: number;
}

export interface SupervisorProfile {
  SupervisorID: number;
  UserID: number;
  department: string;
  expertise: string;
  years_exp: number;
  organization: string;
}

export type UserRole = "Student" | "Mentor" | "Supervisor" | "Admin" | "SystemAdmin" | "OpsAdmin";
export type UserStatus = "active" | "disabled" | "pending";
export type AdminType = "SystemAdmin" | "OpsAdmin";

// API Response Types
export interface UsersApiResponse {
  data: {
    users: User[];
  };
  status: string;
  status_code: number;
}

export interface StudentsApiResponse {
  data: {
    students: User[];
  };
  status: string;
  status_code: number;
}

export interface SupervisorsApiResponse {
  data: {
    supervisors: User[];
  };
  status: string;
  status_code: number;
}

export interface MentorsApiResponse {
  data: {
    mentors: User[];
  };
  status: string;
  status_code: number;
}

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
