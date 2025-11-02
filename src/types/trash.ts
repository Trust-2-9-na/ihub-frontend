export interface TrashItem {
  id: string;
  type: 'cohort' | 'proposal' | 'submission-window';
  title: string;
  description?: string;
  deletedAt: string;
  deletedBy: string;
  originalData: any; // Store the original entity data for restoration
  status: 'deleted' | 'restored';
}

export interface TrashFilters {
  type?: 'cohort' | 'proposal' | 'submission-window' | 'all';
  search?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface TrashStats {
  totalDeleted: number;
  deletedCohorts: number;
  deletedProposals: number;
  deletedWindows: number;
  recentlyDeleted: number; // Last 7 days
}

export interface TrashApiResponse<T = any> {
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

export interface RestoreRequest {
  itemIds: string[];
  type: 'cohort' | 'proposal' | 'submission-window';
}

export interface PermanentDeleteRequest {
  itemIds: string[];
  type: 'cohort' | 'proposal' | 'submission-window';
}


