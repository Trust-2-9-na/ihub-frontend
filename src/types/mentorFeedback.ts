export interface MentorFeedback {
  id: string;
  progressSubmissionId: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  mentorName: string;
  submittedAt: string;
  status: 'draft' | 'submitted' | 'under_review' | 'approved';
  
  // Overall Assessment
  overallRating: number; // 1-5 scale
  overallComments: string;
  
  // Technical Skills Assessment
  technicalSkills: {
    rating: number; // 1-5 scale
    comments: string;
    specificSkills: {
      skill: string;
      level: 'beginner' | 'intermediate' | 'advanced';
      notes: string;
    }[];
  };
  
  // Project Progress Assessment
  projectProgress: {
    rating: number; // 1-5 scale
    comments: string;
    milestones: {
      milestone: string;
      completed: boolean;
      quality: 'excellent' | 'good' | 'satisfactory' | 'needs_improvement';
      notes: string;
    }[];
  };
  
  // Soft Skills Assessment
  softSkills: {
    communication: number; // 1-5 scale
    teamwork: number; // 1-5 scale
    problemSolving: number; // 1-5 scale
    timeManagement: number; // 1-5 scale
    leadership: number; // 1-5 scale
    comments: string;
  };
  
  // Learning & Development
  learningProgress: {
    initiative: number; // 1-5 scale
    adaptability: number; // 1-5 scale
    curiosity: number; // 1-5 scale
    selfReflection: number; // 1-5 scale
    comments: string;
    areasOfGrowth: string[];
    strengths: string[];
  };
  
  // Mentorship Experience
  mentorshipExperience: {
    engagement: number; // 1-5 scale
    responsiveness: number; // 1-5 scale
    proactivity: number; // 1-5 scale
    feedbackReceptiveness: number; // 1-5 scale
    comments: string;
    meetingFrequency: 'weekly' | 'bi-weekly' | 'monthly' | 'as-needed';
    meetingQuality: 'excellent' | 'good' | 'satisfactory' | 'needs_improvement';
  };
  
  // Recommendations
  recommendations: {
    immediateActions: string[];
    shortTermGoals: string[];
    longTermGoals: string[];
    resources: string[];
    nextSteps: string;
  };
  
  // Career Development
  careerDevelopment: {
    careerReadiness: number; // 1-5 scale
    industryKnowledge: number; // 1-5 scale
    networking: number; // 1-5 scale
    professionalSkills: number; // 1-5 scale
    comments: string;
    careerAdvice: string;
    industryInsights: string;
  };
  
  // Challenges & Support
  challenges: {
    technicalChallenges: string[];
    personalChallenges: string[];
    academicChallenges: string[];
    supportProvided: string;
    additionalSupport: string;
  };
  
  // Future Planning
  futurePlanning: {
    readinessForNextPhase: 'ready' | 'needs_improvement' | 'not_ready';
    recommendedTimeline: string;
    prerequisites: string[];
    potentialRisks: string[];
    mitigationStrategies: string;
  };
  
  // Attachments
  attachments?: {
    id: string;
    name: string;
    url: string;
    type: 'document' | 'image' | 'presentation' | 'other';
    uploadedAt: string;
  }[];
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  version: number;
  isAnonymous: boolean;
}

export interface MentorFeedbackFormData {
  // Overall Assessment
  overallRating: string;
  overallComments: string;
  
  // Technical Skills
  technicalRating: string;
  technicalComments: string;
  specificSkills: Array<{
    skill: string;
    level: string;
    notes: string;
  }>;
  
  // Project Progress
  projectRating: string;
  projectComments: string;
  milestones: Array<{
    milestone: string;
    completed: boolean;
    quality: string;
    notes: string;
  }>;
  
  // Soft Skills
  communication: string;
  teamwork: string;
  problemSolving: string;
  timeManagement: string;
  leadership: string;
  softSkillsComments: string;
  
  // Learning & Development
  initiative: string;
  adaptability: string;
  curiosity: string;
  selfReflection: string;
  learningComments: string;
  areasOfGrowth: string;
  strengths: string;
  
  // Mentorship Experience
  engagement: string;
  responsiveness: string;
  proactivity: string;
  feedbackReceptiveness: string;
  mentorshipComments: string;
  meetingFrequency: string;
  meetingQuality: string;
  
  // Recommendations
  immediateActions: string;
  shortTermGoals: string;
  longTermGoals: string;
  resources: string;
  nextSteps: string;
  
  // Career Development
  careerReadiness: string;
  industryKnowledge: string;
  networking: string;
  professionalSkills: string;
  careerComments: string;
  careerAdvice: string;
  industryInsights: string;
  
  // Challenges & Support
  technicalChallenges: string;
  personalChallenges: string;
  academicChallenges: string;
  supportProvided: string;
  additionalSupport: string;
  
  // Future Planning
  readinessForNextPhase: string;
  recommendedTimeline: string;
  prerequisites: string;
  potentialRisks: string;
  mitigationStrategies: string;
  
  // Attachments
  attachments: File[];
}

export interface MentorFeedbackFilters {
  studentId?: string;
  status?: MentorFeedback['status'];
  dateRange?: {
    start: string;
    end: string;
  };
  ratingRange?: {
    min: number;
    max: number;
  };
}

export interface MentorFeedbackStats {
  totalFeedbacks: number;
  averageRating: number;
  feedbacksByStatus: {
    draft: number;
    submitted: number;
    under_review: number;
    approved: number;
  };
  averageScores: {
    technicalSkills: number;
    projectProgress: number;
    softSkills: number;
    learningProgress: number;
    mentorshipExperience: number;
    careerDevelopment: number;
  };
}

export interface MentorFeedbackTemplate {
  id: string;
  name: string;
  description: string;
  sections: {
    id: string;
    title: string;
    weight: number;
    fields: {
      id: string;
      label: string;
      type: 'rating' | 'text' | 'textarea' | 'select' | 'checkbox' | 'multiselect';
      required: boolean;
      options?: string[];
    }[];
  }[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}
