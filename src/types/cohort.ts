export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'mentor' | 'supervisor' | 'admin';
  avatar?: string | null;
  status: 'active' | 'inactive' | 'pending';
  joinedAt: string;
  specialization?: string;
  experience?: string;
  department?: string;
}

export interface Student extends User {
  cohortId?: string;
  cohortName?: string;
  progress?: number;
  lastActivity?: string;
  currentProject?: string;
  nextMilestone?: string;
  mentorNotes?: string;
  assignedAt?: string;
  assignedBy?: {
    id: string;
    name: string;
    email?: string;
  };
  proposals?: Array<{
    proposal_id: number;
    title: string;
    category: string;
    status: string;
  }>;
  rawStudentData?: any; // Store full student data for details modal
}

export interface Cohort {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  maxMembers?: number;
  currentMembers?: number;
  studentCount?: number;
  status: 'active' | 'inactive' | 'upcoming' | 'completed';
  createdBy: string;
  supervisorId?: string; // Keep for backward compatibility
  supervisorIds?: string[]; // New field for multiple supervisors
  supervisors?: User[]; // Populated supervisor objects
  createdAt: string;
  updatedAt: string;
  // Additional fields that might be needed
  mentorId?: string;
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
  supervisorIds?: string[];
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
  supervisorIds?: string[];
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

export interface CohortActivity {
  id: string;
  type: 'cohort_created' | 'cohort_updated' | 'supervisor_assigned' | 'supervisor_removed' | 'student_joined' | 'student_left' | 'member_added' | 'member_removed';
  title: string;
  description: string;
  userId: string;
  userName: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface MentorTask {
  id: string;
  title: string;
  description: string;
  studentId: string;
  studentName: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  type: 'review' | 'meeting' | 'debugging' | 'other';
  createdAt: string;
  completedAt?: string;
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
