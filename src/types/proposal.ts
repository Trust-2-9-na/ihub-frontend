export interface ProposalSubmission {
  id: string;
  title: string;
  description: string;
  objectives: string;
  methodology: string;
  expectedOutcomes: string;
  budget: string;
  timeline: string;
  status: 'pending' | 'approved' | 'rejected' | 'draft';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  feedback?: string;
  windowId: string;
  windowTitle: string;
  studentId: string;
  studentName: string;
  files?: ProposalFile[];
  createdAt: string;
  updatedAt: string;
}

export interface ProposalFile {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  uploadedAt: string;
}

export interface CreateProposalSubmissionRequest {
  title: string;
  description: string;
  objectives: string;
  methodology: string;
  expectedOutcomes: string;
  budget: string;
  timeline: string;
  windowId: string;
  files?: File[];
}

export interface UpdateProposalSubmissionRequest {
  title?: string;
  description?: string;
  objectives?: string;
  methodology?: string;
  expectedOutcomes?: string;
  budget?: string;
  timeline?: string;
  files?: File[];
}

export interface ProposalFilters {
  status?: 'pending' | 'approved' | 'rejected' | 'draft';
  windowId?: string;
  search?: string;
}

export interface ProposalStats {
  totalSubmissions: number;
  pendingSubmissions: number;
  approvedSubmissions: number;
  rejectedSubmissions: number;
  draftSubmissions: number;
}

export interface ProposalApiResponse<T = any> {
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