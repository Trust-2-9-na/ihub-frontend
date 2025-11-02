export type ProposalStatus = 'pending' | 'approved' | 'rejected' | 'draft';

export interface ProposalDetail {
  id: string;
  title: string;
  description: string;
  status: ProposalStatus;
  submittedDate: string;
  lastModified: string;
  supervisor: string;
  department: string;
  budget: string;
  timeline: string;
  objectives?: string;
  methodology?: string;
  expectedOutcomes?: string;
  teamMembers?: string;
  files?: Array<{
    name: string;
    size: string;
    type: string;
    url: string;
  }>;
  comments?: Array<{
    id: string;
    author: string;
    date: string;
    comment: string;
    type: string;
  }>;
}

export interface ProposalSubmission {
  id: string;
  title: string;
  subfield: string;
  department: string;
  category: string;
  abstract: string;
  status: 'pending' | 'approved' | 'rejected' | 'draft';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  feedback?: string;
  windowId: string;
  windowTitle: string;
  studentId: string;
  studentName: string;
  submitted_by?: string;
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
  abstract: string;
  document_url: string;
  category: string;
  subfield: string;
  team_id?: string | number;
  window_id: number;
  submit: boolean;
}

export interface UpdateProposalSubmissionRequest {
  title?: string;
  subfield?: string;
  abstract?: string;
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

export interface ProposalSubmissionResponse {
  message: string;
  proposal_id: number;
  status: string;
  title: string;
}






/********************************************************************************
 * Proposal Review Types
 *********************************************************************************/
export interface ProposalReviewRequest {
  comments: string;
  decision: 'Approved' | 'Rejected';
  cohort_name: string;
}

export interface ProposalReviewResponse {
  message: string;
  proposal_id: number;
  status: string;
  review_id?: number;
}