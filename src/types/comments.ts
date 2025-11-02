export interface Comment {
  id: string;
  progressSubmissionId: string;
  authorId: string;
  authorName: string;
  authorRole: 'student' | 'mentor' | 'supervisor';
  authorEmail: string;
  content: string;
  parentId?: string; // For replies
  isEdited: boolean;
  editedAt?: string;
  createdAt: string;
  updatedAt: string;
  reactions: CommentReaction[];
  attachments?: CommentAttachment[];
  isPinned: boolean;
  isResolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface CommentReaction {
  id: string;
  commentId: string;
  userId: string;
  userName: string;
  reactionType: 'like' | 'dislike' | 'love' | 'laugh' | 'angry' | 'sad' | 'wow';
  createdAt: string;
}

export interface CommentAttachment {
  id: string;
  commentId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
}

export interface CommentThread {
  comment: Comment;
  replies: Comment[];
  totalReplies: number;
}

export interface CommentFilters {
  authorRole?: 'student' | 'mentor' | 'supervisor';
  isPinned?: boolean;
  isResolved?: boolean;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface CommentStats {
  totalComments: number;
  totalReplies: number;
  commentsByRole: {
    student: number;
    mentor: number;
    supervisor: number;
  };
  pinnedComments: number;
  resolvedComments: number;
}
