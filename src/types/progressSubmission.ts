export interface ProgressSubmission {
  id?: string;
  studentId: string;
  cohortId: string;
  submissionDate: string;
  period: {
    startDate: string;
    endDate: string;
  };
  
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
    currentPhase: 'planning' | 'development' | 'testing' | 'deployment' | 'completion';
    challenges: string;
    nextSteps: string;
    deliverables: string;
  };
  
  // Skills Development
  skillsDevelopment: {
    technicalSkills: string[];
    softSkills: string[];
    newSkillsLearned: string;
    skillsToImprove: string;
    certifications?: string[];
  };
  
  // Mentorship & Collaboration
  mentorship: {
    mentorFeedback: string;
    mentorRating: number; // 1-5 scale
    collaborationWithPeers: string;
    leadershipOpportunities: string;
    networkingEvents: string;
  };
  
  // Personal Development
  personalDevelopment: {
    timeManagement: number; // 1-5 scale
    workLifeBalance: number; // 1-5 scale
    stressLevel: number; // 1-5 scale
    personalGoals: string;
    challenges: string;
    achievements: string;
  };
  
  // Future Planning
  futurePlanning: {
    careerGoals: string;
    internshipPlans: string;
    furtherEducation: string;
    skillDevelopmentPlan: string;
  };
  
  // Files and Attachments
  attachments?: {
    id: string;
    name: string;
    url: string;
    type: 'document' | 'image' | 'presentation' | 'other';
    uploadedAt: string;
  }[];
  
  // Status and Review
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'needs_revision';
  submittedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  feedback?: string;
  revisionNotes?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface ProgressSubmissionFormData {
  // Academic Progress
  coursesCompleted: string;
  totalCourses: string;
  gpa: string;
  currentSemester: string;
  academicChallenges: string;
  academicGoals: string;
  
  // Project Progress
  projectTitle: string;
  projectDescription: string;
  milestonesCompleted: string;
  totalMilestones: string;
  currentPhase: string;
  challenges: string;
  nextSteps: string;
  deliverables: string;
  
  // Skills Development
  technicalSkills: string;
  softSkills: string;
  newSkillsLearned: string;
  skillsToImprove: string;
  certifications: string;
  
  // Mentorship & Collaboration
  mentorFeedback: string;
  mentorRating: string;
  collaborationWithPeers: string;
  leadershipOpportunities: string;
  networkingEvents: string;
  
  // Personal Development
  timeManagement: string;
  workLifeBalance: string;
  stressLevel: string;
  personalGoals: string;
  personalChallenges: string;
  achievements: string;
  
  // Future Planning
  careerGoals: string;
  internshipPlans: string;
  furtherEducation: string;
  skillDevelopmentPlan: string;
  
  // Files
  attachments: File[];
}

export interface ProgressSubmissionFilters {
  studentId?: string;
  cohortId?: string;
  status?: ProgressSubmission['status'];
  dateRange?: {
    start: string;
    end: string;
  };
  period?: {
    start: string;
    end: string;
  };
}

export interface ProgressSubmissionStats {
  totalSubmissions: number;
  pendingReview: number;
  approved: number;
  needsRevision: number;
  averageRating: number;
  completionRate: number;
}
