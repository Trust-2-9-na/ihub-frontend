export interface Cohort {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  maxMembers?: number;
  currentMembers?: number;
  status: 'active' | 'inactive' | 'upcoming';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  // Additional fields that might be needed
  mentorId?: string;
  supervisorId?: string;
  department?: string;
  program?: string;
  tags?: string[];
}

export interface CohortMember {
  id: string;
  userId: string;
  cohortId: string;
  role: 'student' | 'mentor' | 'supervisor';
  joinedAt: string;
  status: 'active' | 'inactive' | 'removed';
  user?: {
    id: string;
    username: string;
    email: string;
    first_name?: string;
    last_name?: string;
    image?: string;
  };
}

export interface CreateCohortRequest {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  maxMembers?: number;
  department?: string;
  program?: string;
  tags?: string[];
}

export interface UpdateCohortRequest {
  name?: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  maxMembers?: number;
  status?: 'active' | 'inactive' | 'upcoming';
  department?: string;
  program?: string;
  tags?: string[];
}

export interface CohortFilters {
  status?: 'active' | 'inactive' | 'upcoming';
  search?: string;
}

export interface CohortStats {
  totalCohorts: number;
  activeCohorts: number;
  completedCohorts: number;
  totalMembers: number;
  averageMembersPerCohort: number;
}

export interface CohortApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
