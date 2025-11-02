export interface ProposalWindow {
  id: string;
  title: string;
  startDate: string;
  deadline: string;
  cohortId: string;
  status: 'active' | 'inactive' | 'upcoming' | 'expired';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  description?: string;
  maxSubmissions?: number;
  currentSubmissions?: number;
  school?: string;
  program?: string;
  yearOfStudy?: string;
}

export interface CreateProposalWindowRequest {
  title: string;
  startDate: string;
  deadline: string;
  school?: string;
  program?: string;
  yearOfStudy?: string;
}

export interface UpdateProposalWindowRequest {
  title?: string;
  startDate?: string;
  deadline?: string;
  school?: string;
  program?: string;
  yearOfStudy?: string;
}

export interface WindowFilters {
  status?: 'active' | 'inactive' | 'upcoming' | 'expired';
  search?: string;
}

export interface WindowStats {
  totalWindows: number;
  activeWindows: number;
  expiredWindows: number;
  upcomingWindows: number;
  totalSubmissions: number;
  averageSubmissionsPerWindow: number;
}

export interface WindowApiResponse<T = any> {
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
