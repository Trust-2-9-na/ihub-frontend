import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import DashboardLayout from '../../../../layouts/DashboardLayout';
import RoleRedirect from '../../../../guards/RoleRedirect';
import MentorFeedbackForm from '../../../../components/mentor/MentorFeedbackForm';
import { MentorFeedback, MentorFeedbackFormData } from '../../../../types/mentorFeedback';
import Toast from '../../../../components/common/Toast';
import { Buttons } from '../../../../components/buttons';

import { 
  ArrowLeft, 
  Star, 
  Clock, 
  User, 
  Calendar, 
  Edit, 
  Save, 
  Send,
  Download,
  Share2,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Target,
  BookOpen,
  Users,
  Award,
  MessageSquare
} from 'lucide-react';

export default function MentorFeedbackDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<MentorFeedback | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [toast, setToast] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'info';
    message: string;
  }>({
    show: false,
    type: 'info',
    message: ''
  });

  useEffect(() => {
    if (id) {
      fetchFeedback();
    }
  }, [id]);

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      // Mock data - replace with actual API call
      const mockFeedback: MentorFeedback = {
        id: id as string,
        progressSubmissionId: 'submission-1',
        studentId: 'student-1',
        studentName: 'Alice Johnson',
        mentorId: 'mentor-1',
        mentorName: 'Dr. Sarah Chen',
        submittedAt: '2024-03-15T10:30:00Z',
        status: 'submitted',
        overallRating: 4.2,
        overallComments: 'Alice has shown excellent progress in her technical skills and project work. She demonstrates strong problem-solving abilities and is proactive in seeking help when needed. Her communication skills have improved significantly, and she shows great potential for leadership roles.',
        technicalSkills: {
          rating: 4,
          comments: 'Strong foundation in React and Node.js, good understanding of database design. Alice has shown consistent improvement in her coding practices and is now writing more maintainable code.',
          specificSkills: [
            { skill: 'React', level: 'intermediate', notes: 'Good component structure and state management' },
            { skill: 'Node.js', level: 'intermediate', notes: 'Solid API development with proper error handling' },
            { skill: 'Database Design', level: 'beginner', notes: 'Basic understanding, needs more practice with complex queries' },
            { skill: 'Git', level: 'intermediate', notes: 'Good version control practices' }
          ]
        },
        projectProgress: {
          rating: 4.5,
          comments: 'Excellent project management and milestone completion. Alice has been proactive in identifying potential issues and finding solutions.',
          milestones: [
            { milestone: 'Database Design', completed: true, quality: 'good', notes: 'Well-structured schema with proper relationships' },
            { milestone: 'API Implementation', completed: true, quality: 'excellent', notes: 'Clean, documented code with comprehensive error handling' },
            { milestone: 'Frontend Integration', completed: false, quality: 'satisfactory', notes: 'In progress, showing good progress' },
            { milestone: 'Testing', completed: false, quality: 'satisfactory', notes: 'Planned for next phase' }
          ]
        },
        softSkills: {
          communication: 4,
          teamwork: 5,
          problemSolving: 4,
          timeManagement: 3,
          leadership: 3,
          comments: 'Great team player with excellent communication skills. Alice is always willing to help teammates and takes initiative in group discussions.'
        },
        learningProgress: {
          initiative: 4,
          adaptability: 4,
          curiosity: 5,
          selfReflection: 3,
          comments: 'Very curious and eager to learn new technologies. Alice often asks thoughtful questions and seeks out additional resources.',
          areasOfGrowth: ['Time management', 'Advanced algorithms', 'System design'],
          strengths: ['Problem solving', 'Communication', 'Teamwork', 'Curiosity']
        },
        mentorshipExperience: {
          engagement: 4,
          responsiveness: 5,
          proactivity: 4,
          feedbackReceptiveness: 4,
          comments: 'Very engaged in mentorship sessions. Alice comes prepared with questions and implements feedback effectively.',
          meetingFrequency: 'weekly',
          meetingQuality: 'excellent'
        },
        recommendations: {
          immediateActions: ['Complete frontend integration', 'Improve time management skills', 'Start learning advanced React patterns'],
          shortTermGoals: ['Master React hooks and context', 'Complete project documentation', 'Learn testing frameworks'],
          longTermGoals: ['Become a full-stack developer', 'Lead a team project', 'Contribute to open source'],
          resources: ['React Advanced Patterns course', 'Time management workshop', 'System design interview prep'],
          nextSteps: 'Continue with current project, start learning advanced concepts, and consider taking on more leadership responsibilities'
        },
        careerDevelopment: {
          careerReadiness: 4,
          industryKnowledge: 3,
          networking: 3,
          professionalSkills: 4,
          comments: 'Good technical foundation, needs more industry exposure and networking opportunities.',
          careerAdvice: 'Focus on building a strong portfolio with diverse projects and start networking with industry professionals.',
          industryInsights: 'Full-stack developers are in high demand, especially those with strong problem-solving skills and good communication.'
        },
        challenges: {
          technicalChallenges: ['Complex state management in React', 'API integration with error handling', 'Database optimization'],
          personalChallenges: ['Time management', 'Work-life balance', 'Imposter syndrome'],
          academicChallenges: ['Balancing coursework with project work', 'Understanding advanced algorithms'],
          supportProvided: 'Regular check-ins, technical guidance, time management tips, encouragement and motivation',
          additionalSupport: 'Consider time management workshop and peer study groups'
        },
        futurePlanning: {
          readinessForNextPhase: 'ready',
          recommendedTimeline: '2-3 months',
          prerequisites: ['Complete current project', 'Improve time management', 'Learn testing frameworks'],
          potentialRisks: ['Overcommitment', 'Burnout', 'Technical debt'],
          mitigationStrategies: 'Set clear boundaries, prioritize tasks, regular breaks, and maintain work-life balance'
        },
        createdAt: '2024-03-15T10:30:00Z',
        updatedAt: '2024-03-15T10:30:00Z',
        version: 1,
        isAnonymous: false
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      setFeedback(mockFeedback);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to load feedback data'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async (data: MentorFeedbackFormData) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Feedback updated:', data);
      
      setToast({
        show: true,
        type: 'success',
        message: 'Feedback updated successfully!'
      });
      
      setIsEditing(false);
      fetchFeedback();
      
    } catch (error) {
      console.error('Error updating feedback:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to update feedback. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSave = async (data: MentorFeedbackFormData) => {
    setLoading(true);
    try {
      // Simulate API call for draft save
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Feedback saved as draft:', data);
      
      setToast({
        show: true,
        type: 'info',
        message: 'Feedback saved as draft!'
      });
      
    } catch (error) {
      console.error('Error saving draft:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to save draft. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'under_review': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const renderRatingStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <Star
            key={value}
            size={16}
            className={value <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
          />
        ))}
        <span className="ml-2 text-sm font-medium text-gray-600">{rating.toFixed(1)}</span>
      </div>
    );
  };

  const renderSection = (title: string, icon: React.ReactNode, content: React.ReactNode) => {
    return (
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center gap-3 mb-4">
          {icon}
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
        {content}
      </div>
    );
  };

  if (loading && !feedback) {
    return (
      <RoleRedirect allowedRoles={["mentor"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  if (!feedback) {
    return (
      <RoleRedirect allowedRoles={["mentor"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Feedback Not Found</h2>
              <p className="text-gray-600 mb-6">The requested feedback could not be found.</p>
              <Buttons 
                variant="contained" 
                color="primary" 
                onClick={() => router.push('/dashboard/mentor/feedback')}
              >
                Back to Feedback List
              </Buttons>
            </div>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  if (isEditing) {
    return (
      <RoleRedirect allowedRoles={["mentor"]}>
        <DashboardLayout>
          <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="mb-6">
                <Buttons variant="outlined" color="default" onClick={() => setIsEditing(false)}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  <ArrowLeft size={20} />
                  Back to Feedback View
                </Buttons>
              </div>
              
              <MentorFeedbackForm
                studentId={feedback.studentId}
                studentName={feedback.studentName}
                progressSubmissionId={feedback.progressSubmissionId}
                onSubmit={handleFeedbackSubmit}
                onSave={handleFeedbackSave}
                loading={loading}
                existingFeedback={feedback}
              />
            </div>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  return (
    <RoleRedirect allowedRoles={["mentor"]}>
      <DashboardLayout>
        <div className="min-h-screen bg-gray-50">
          {/* Page Header */}
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => router.back()}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Feedback Details</h1>
                    <p className="text-gray-600">Mentor feedback for {feedback.studentName}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(feedback.status)}`}>
                    {feedback.status.replace('_', ' ').toUpperCase()}
                  </span>
                  
                  <div className="flex items-center gap-2">
                    <Buttons
                      variant="contained"
                      color="primary"
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit size={16} />
                      Edit
                    </Buttons>
                    
                    <Buttons variant="contained" color="default">
                      <Download size={16} />
                      Export
                    </Buttons>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Feedback Content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="space-y-8">
              {/* Overall Assessment */}
              {renderSection(
                'Overall Assessment',
                <Star size={20} className="text-yellow-600" />,
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Overall Rating</span>
                    {renderRatingStars(feedback.overallRating)}
                  </div>
                  <div>
                    <p className="text-gray-700 leading-relaxed">{feedback.overallComments}</p>
                  </div>
                </div>
              )}

              {/* Technical Skills */}
              {renderSection(
                'Technical Skills',
                <Target size={20} className="text-blue-600" />,
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Technical Rating</span>
                    {renderRatingStars(feedback.technicalSkills.rating)}
                  </div>
                  <div>
                    <p className="text-gray-700 mb-4">{feedback.technicalSkills.comments}</p>
                    <div className="space-y-3">
                      <h4 className="font-medium text-gray-900">Specific Skills</h4>
                      {feedback.technicalSkills.specificSkills.map((skill, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <span className="font-medium text-gray-900">{skill.skill}</span>
                            <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                              skill.level === 'advanced' ? 'bg-green-100 text-green-800' :
                              skill.level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }`}>
                              {skill.level}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{skill.notes}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Project Progress */}
              {renderSection(
                'Project Progress',
                <BookOpen size={20} className="text-green-600" />,
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Project Rating</span>
                    {renderRatingStars(feedback.projectProgress.rating)}
                  </div>
                  <div>
                    <p className="text-gray-700 mb-4">{feedback.projectProgress.comments}</p>
                    <div className="space-y-3">
                      <h4 className="font-medium text-gray-900">Milestones</h4>
                      {feedback.projectProgress.milestones.map((milestone, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              milestone.completed ? 'bg-green-500' : 'bg-gray-300'
                            }`} />
                            <span className="font-medium text-gray-900">{milestone.milestone}</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              milestone.quality === 'excellent' ? 'bg-green-100 text-green-800' :
                              milestone.quality === 'good' ? 'bg-blue-100 text-blue-800' :
                              milestone.quality === 'satisfactory' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {milestone.quality}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{milestone.notes}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Soft Skills */}
              {renderSection(
                'Soft Skills',
                <Users size={20} className="text-purple-600" />,
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Communication</span>
                      {renderRatingStars(feedback.softSkills.communication)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Teamwork</span>
                      {renderRatingStars(feedback.softSkills.teamwork)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Problem Solving</span>
                      {renderRatingStars(feedback.softSkills.problemSolving)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Time Management</span>
                      {renderRatingStars(feedback.softSkills.timeManagement)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Leadership</span>
                      {renderRatingStars(feedback.softSkills.leadership)}
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-700">{feedback.softSkills.comments}</p>
                  </div>
                </div>
              )}

              {/* Learning & Development */}
              {renderSection(
                'Learning & Development',
                <TrendingUp size={20} className="text-orange-600" />,
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Initiative</span>
                      {renderRatingStars(feedback.learningProgress.initiative)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Adaptability</span>
                      {renderRatingStars(feedback.learningProgress.adaptability)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Curiosity</span>
                      {renderRatingStars(feedback.learningProgress.curiosity)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Self-Reflection</span>
                      {renderRatingStars(feedback.learningProgress.selfReflection)}
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-700 mb-4">{feedback.learningProgress.comments}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Strengths</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {feedback.learningProgress.strengths.map((strength, index) => (
                            <li key={index}>• {strength}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Areas of Growth</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {feedback.learningProgress.areasOfGrowth.map((area, index) => (
                            <li key={index}>• {area}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {renderSection(
                'Recommendations',
                <Award size={20} className="text-indigo-600" />,
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Immediate Actions</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {feedback.recommendations.immediateActions.map((action, index) => (
                          <li key={index}>• {action}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Short-term Goals</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {feedback.recommendations.shortTermGoals.map((goal, index) => (
                          <li key={index}>• {goal}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Long-term Goals</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {feedback.recommendations.longTermGoals.map((goal, index) => (
                          <li key={index}>• {goal}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Recommended Resources</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {feedback.recommendations.resources.map((resource, index) => (
                          <li key={index}>• {resource}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Next Steps</h4>
                    <p className="text-gray-700">{feedback.recommendations.nextSteps}</p>
                  </div>
                </div>
              )}

              {/* Future Planning */}
              {renderSection(
                'Future Planning',
                <Clock size={20} className="text-teal-600" />,
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Readiness for Next Phase</h4>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        feedback.futurePlanning.readinessForNextPhase === 'ready' ? 'bg-green-100 text-green-800' :
                        feedback.futurePlanning.readinessForNextPhase === 'needs_improvement' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {feedback.futurePlanning.readinessForNextPhase.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Recommended Timeline</h4>
                      <p className="text-gray-700">{feedback.futurePlanning.recommendedTimeline}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Prerequisites</h4>
                      <p className="text-gray-700">{feedback.futurePlanning.prerequisites}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Potential Risks</h4>
                      <p className="text-gray-700">{feedback.futurePlanning.potentialRisks}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Mitigation Strategies</h4>
                    <p className="text-gray-700">{feedback.futurePlanning.mitigationStrategies}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Toast Notification */}
        {toast.show && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(prev => ({ ...prev, show: false }))}
          />
        )}
      </DashboardLayout>
    </RoleRedirect>
  );
}
