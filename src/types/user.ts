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
}

export type UserRole = "student" | "mentor" | "supervisor" | "admin";
export type UserStatus = "active" | "disabled" | "pending";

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
