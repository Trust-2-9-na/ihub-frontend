export interface ProposalReview {
  id: string;
  proposalId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  windowId: string;
  windowTitle: string;
  title: string;
  subfield: string;
  abstract: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewerName?: string;
  feedback?: string;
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

export interface ReviewDecision {
  proposalId: string;
  decision: 'approved' | 'rejected';
  feedback: string;
  reviewerId: string;
}

export interface ProposalReviewFilters {
  status?: 'pending' | 'approved' | 'rejected';
  windowId?: string;
  studentId?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ProposalReviewStats {
  totalProposals: number;
  pendingProposals: number;
  approvedProposals: number;
  rejectedProposals: number;
  totalWindows: number;
  averageReviewTime: number; // in hours
}

export interface WindowWithProposals {
  windowId: string;
  windowTitle: string;
  startDate: string;
  deadline: string;
  status: 'active' | 'upcoming' | 'expired';
  proposals: ProposalReview[];
  stats: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

export interface ProposalReviewApiResponse<T = any> {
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
