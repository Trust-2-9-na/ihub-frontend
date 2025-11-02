export interface SupervisorReview {
  id: string;
  progressSubmissionId: string;
  studentId: string;
  studentName: string;
  cohortId: string;
  cohortName: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy: string;
  status: 'pending' | 'under_review' | 'approved' | 'needs_revision' | 'rejected';
  
  // Review Scores (1-5 scale)
  scores: {
    academicProgress: number;
    projectProgress: number;
    skillsDevelopment: number;
    mentorshipEngagement: number;
    personalDevelopment: number;
    overallPerformance: number;
  };
  
  // Detailed Feedback
  feedback: {
    academicFeedback: string;
    projectFeedback: string;
    skillsFeedback: string;
    mentorshipFeedback: string;
    personalFeedback: string;
    strengths: string;
    areasForImprovement: string;
    recommendations: string;
    generalComments: string;
  };
  
  // Review Actions
  actions: {
    requiresRevision: boolean;
    revisionNotes?: string;
    approvedForNextPhase: boolean;
    needsMentorMeeting: boolean;
    mentorMeetingNotes?: string;
    additionalResources?: string[];
    followUpRequired: boolean;
    followUpDate?: string;
  };
  
  // Review Metadata
  reviewDuration: number; // in minutes
  reviewVersion: number;
  previousReviewId?: string;
  
  // Attachments
  reviewAttachments?: {
    id: string;
    name: string;
    url: string;
    type: 'document' | 'image' | 'presentation';
    uploadedAt: string;
  }[];
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface ProgressSubmissionForReview {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  cohortId: string;
  cohortName: string;
  submittedAt: string;
  status: 'submitted' | 'under_review' | 'approved' | 'needs_revision';
  
  // Academic Progress
  academicProgress: {
    coursesCompleted: number;
    totalCourses: number;
    gpa?: number;
    currentSemester: string;
    academicChallenges: string;
    academicGoals: string;
  };
  
  // Project Progress
  projectProgress: {
    projectTitle: string;
    projectDescription: string;
    milestonesCompleted: number;
    totalMilestones: number;
    currentPhase: string;
    challenges: string;
    nextSteps: string;
    deliverables: string;
  };
  
  // Skills Development
  skillsDevelopment: {
    technicalSkills: string;
    softSkills: string;
    newSkillsLearned: string;
    skillsToImprove: string;
    certifications: string;
  };
  
  // Mentorship & Collaboration
  mentorship: {
    mentorFeedback: string;
    mentorRating: number;
    collaborationWithPeers: string;
    leadershipOpportunities: string;
    networkingEvents: string;
  };
  
  // Personal Development
  personalDevelopment: {
    timeManagement: number;
    workLifeBalance: number;
    stressLevel: number;
    personalGoals: string;
    personalChallenges: string;
    achievements: string;
  };
  
  // Future Planning
  futurePlanning: {
    careerGoals: string;
    internshipPlans: string;
    furtherEducation: string;
    skillDevelopmentPlan: string;
  };
  
  // Attachments
  attachments?: {
    id: string;
    name: string;
    url: string;
    type: string;
    uploadedAt: string;
  }[];
  
  // Previous Reviews
  previousReviews?: SupervisorReview[];
}

export interface ReviewFilters {
  status?: SupervisorReview['status'];
  cohortId?: string;
  studentId?: string;
  dateRange?: {
    start: string;
    end: string;
  };
  scoreRange?: {
    min: number;
    max: number;
  };
}

export interface ReviewStats {
  totalReviews: number;
  pendingReviews: number;
  completedReviews: number;
  averageScore: number;
  averageReviewTime: number; // in minutes
  revisionRate: number; // percentage
}

export interface ReviewTemplate {
  id: string;
  name: string;
  description: string;
  sections: {
    id: string;
    title: string;
    weight: number;
    criteria: {
      id: string;
      description: string;
      maxScore: number;
    }[];
  }[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

