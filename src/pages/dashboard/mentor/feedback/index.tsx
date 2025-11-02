import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import DashboardLayout from '../../../../layouts/DashboardLayout';
import RoleRedirect from '../../../../guards/RoleRedirect';
import MentorFeedbackForm from '../../../../components/mentor/MentorFeedbackForm';
import { MentorFeedback, MentorFeedbackFormData, MentorFeedbackStats } from '../../../../types/mentorFeedback';
import Toast from '../../../../components/common/Toast';
import { Buttons } from '../../../../components/buttons';
import { Inputs } from '../../../../components/inputs';

import { 
  Plus, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  Star, 
  Clock, 
  User, 
  Calendar,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  FileText,
  BarChart3,
  ArrowLeft
} from 'lucide-react';

export default function MentorFeedbackPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [feedbacks, setFeedbacks] = useState<MentorFeedback[]>([]);
  const [stats, setStats] = useState<MentorFeedbackStats | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{id: string, name: string} | null>(null);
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
    fetchFeedbacks();
    fetchStats();
  }, []);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      // Mock data - replace with actual API call
      const mockFeedbacks: MentorFeedback[] = [
        {
          id: 'feedback-1',
          progressSubmissionId: 'submission-1',
          studentId: 'student-1',
          studentName: 'Alice Johnson',
          mentorId: 'mentor-1',
          mentorName: 'Dr. Sarah Chen',
          submittedAt: '2024-03-15T10:30:00Z',
          status: 'submitted',
          overallRating: 4.2,
          overallComments: 'Alice has shown excellent progress in her technical skills and project work. She demonstrates strong problem-solving abilities and is proactive in seeking help when needed.',
          technicalSkills: {
            rating: 4,
            comments: 'Strong foundation in React and Node.js, good understanding of database design.',
            specificSkills: [
              { skill: 'React', level: 'intermediate', notes: 'Good component structure' },
              { skill: 'Node.js', level: 'intermediate', notes: 'Solid API development' },
              { skill: 'Database Design', level: 'beginner', notes: 'Needs more practice' }
            ]
          },
          projectProgress: {
            rating: 4.5,
            comments: 'Excellent project management and milestone completion.',
            milestones: [
              { milestone: 'Database Design', completed: true, quality: 'good', notes: 'Well-structured schema' },
              { milestone: 'API Implementation', completed: true, quality: 'excellent', notes: 'Clean, documented code' },
              { milestone: 'Frontend Integration', completed: false, quality: 'satisfactory', notes: 'In progress' }
            ]
          },
          softSkills: {
            communication: 4,
            teamwork: 5,
            problemSolving: 4,
            timeManagement: 3,
            leadership: 3,
            comments: 'Great team player, excellent communication skills.'
          },
          learningProgress: {
            initiative: 4,
            adaptability: 4,
            curiosity: 5,
            selfReflection: 3,
            comments: 'Very curious and eager to learn new technologies.',
            areasOfGrowth: ['Time management', 'Advanced algorithms'],
            strengths: ['Problem solving', 'Communication', 'Teamwork']
          },
          mentorshipExperience: {
            engagement: 4,
            responsiveness: 5,
            proactivity: 4,
            feedbackReceptiveness: 4,
            comments: 'Very engaged in mentorship sessions.',
            meetingFrequency: 'weekly',
            meetingQuality: 'excellent'
          },
          recommendations: {
            immediateActions: ['Complete frontend integration', 'Improve time management'],
            shortTermGoals: ['Learn advanced React patterns', 'Complete project documentation'],
            longTermGoals: ['Master full-stack development', 'Lead a team project'],
            resources: ['React Advanced Patterns course', 'Time management workshop'],
            nextSteps: 'Continue with current project, start learning advanced concepts'
          },
          careerDevelopment: {
            careerReadiness: 4,
            industryKnowledge: 3,
            networking: 3,
            professionalSkills: 4,
            comments: 'Good technical foundation, needs more industry exposure.',
            careerAdvice: 'Focus on building a strong portfolio and networking.',
            industryInsights: 'Full-stack developers are in high demand.'
          },
          challenges: {
            technicalChallenges: ['Complex state management', 'API integration'],
            personalChallenges: ['Time management', 'Work-life balance'],
            academicChallenges: ['Balancing coursework with project work'],
            supportProvided: 'Regular check-ins, technical guidance, time management tips',
            additionalSupport: 'Consider time management workshop'
          },
          futurePlanning: {
            readinessForNextPhase: 'ready',
            recommendedTimeline: '2-3 months',
            prerequisites: ['Complete current project', 'Improve time management'],
            potentialRisks: ['Overcommitment', 'Burnout'],
            mitigationStrategies: 'Set clear boundaries, prioritize tasks'
          },
          createdAt: '2024-03-15T10:30:00Z',
          updatedAt: '2024-03-15T10:30:00Z',
          version: 1,
          isAnonymous: false
        },
        {
          id: 'feedback-2',
          progressSubmissionId: 'submission-2',
          studentId: 'student-2',
          studentName: 'Bob Smith',
          mentorId: 'mentor-1',
          mentorName: 'Dr. Sarah Chen',
          submittedAt: '2024-03-14T14:20:00Z',
          status: 'draft',
          overallRating: 3.8,
          overallComments: 'Bob shows good potential but needs more focus on technical fundamentals.',
          technicalSkills: {
            rating: 3,
            comments: 'Basic understanding but needs more practice.',
            specificSkills: [
              { skill: 'Python', level: 'beginner', notes: 'Learning basics' },
              { skill: 'JavaScript', level: 'beginner', notes: 'Needs more practice' }
            ]
          },
          projectProgress: {
            rating: 3.5,
            comments: 'Making progress but behind schedule.',
            milestones: [
              { milestone: 'Project Setup', completed: true, quality: 'satisfactory', notes: 'Basic setup done' },
              { milestone: 'Core Features', completed: false, quality: 'needs_improvement', notes: 'In progress' }
            ]
          },
          softSkills: {
            communication: 3,
            teamwork: 4,
            problemSolving: 3,
            timeManagement: 2,
            leadership: 2,
            comments: 'Needs improvement in communication and time management.'
          },
          learningProgress: {
            initiative: 3,
            adaptability: 3,
            curiosity: 4,
            selfReflection: 2,
            comments: 'Shows interest but needs more self-direction.',
            areasOfGrowth: ['Technical fundamentals', 'Communication', 'Time management'],
            strengths: ['Curiosity', 'Teamwork']
          },
          mentorshipExperience: {
            engagement: 3,
            responsiveness: 3,
            proactivity: 2,
            feedbackReceptiveness: 3,
            comments: 'Sometimes needs encouragement to engage.',
            meetingFrequency: 'bi-weekly',
            meetingQuality: 'good'
          },
          recommendations: {
            immediateActions: ['Focus on technical fundamentals', 'Improve communication'],
            shortTermGoals: ['Complete basic Python course', 'Practice coding daily'],
            longTermGoals: ['Build confidence in programming', 'Develop better study habits'],
            resources: ['Python for Beginners', 'Communication skills workshop'],
            nextSteps: 'Focus on fundamentals before advancing'
          },
          careerDevelopment: {
            careerReadiness: 2,
            industryKnowledge: 2,
            networking: 2,
            professionalSkills: 3,
            comments: 'Early stage, needs more development.',
            careerAdvice: 'Focus on building strong fundamentals first.',
            industryInsights: 'Start with basics, build confidence gradually.'
          },
          challenges: {
            technicalChallenges: ['Understanding programming concepts', 'Debugging'],
            personalChallenges: ['Confidence', 'Study habits'],
            academicChallenges: ['Keeping up with coursework'],
            supportProvided: 'Extra tutoring sessions, encouragement, study tips',
            additionalSupport: 'Consider peer study groups'
          },
          futurePlanning: {
            readinessForNextPhase: 'needs_improvement',
            recommendedTimeline: '6-8 months',
            prerequisites: ['Master basic programming', 'Improve study habits'],
            potentialRisks: ['Losing motivation', 'Falling behind'],
            mitigationStrategies: 'Regular check-ins, celebrate small wins'
          },
          createdAt: '2024-03-14T14:20:00Z',
          updatedAt: '2024-03-14T14:20:00Z',
          version: 1,
          isAnonymous: false
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      setFeedbacks(mockFeedbacks);
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to load feedback data'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      // Mock stats data
      const mockStats: MentorFeedbackStats = {
        totalFeedbacks: 2,
        averageRating: 4.0,
        feedbacksByStatus: {
          draft: 1,
          submitted: 1,
          under_review: 0,
          approved: 0
        },
        averageScores: {
          technicalSkills: 3.5,
          projectProgress: 4.0,
          softSkills: 3.5,
          learningProgress: 3.5,
          mentorshipExperience: 3.5,
          careerDevelopment: 3.0
        }
      };

      setStats(mockStats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleFeedbackSubmit = async (data: MentorFeedbackFormData) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Feedback submitted:', data);
      
      setToast({
        show: true,
        type: 'success',
        message: 'Feedback submitted successfully!'
      });
      
      setShowForm(false);
      setSelectedStudent(null);
      fetchFeedbacks();
      
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to submit feedback. Please try again.'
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

  const handleEditFeedback = (feedback: MentorFeedback) => {
    setSelectedStudent({ id: feedback.studentId, name: feedback.studentName });
    setShowForm(true);
  };

  const handleDeleteFeedback = async (feedbackId: string) => {
    if (!confirm('Are you sure you want to delete this feedback?')) return;
    
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setFeedbacks(prev => prev.filter(f => f.id !== feedbackId));
      
      setToast({
        show: true,
        type: 'success',
        message: 'Feedback deleted successfully!'
      });
      
    } catch (error) {
      console.error('Error deleting feedback:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to delete feedback. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredFeedbacks = feedbacks.filter(feedback => {
    const matchesSearch = feedback.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         feedback.overallComments.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || feedback.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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

  if (showForm && selectedStudent) {
    return (
      
      <RoleRedirect allowedRoles={["mentor"]}>
        <DashboardLayout>
          <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="mb-6">
                <Buttons
                  variant="text"
                  color="default"
                  onClick={() => {
                    setShowForm(false);
                    setSelectedStudent(null);
                  }}
                >
                  <ArrowLeft size={20} />
                  Back to Feedback List
                </Buttons>
              </div>
              
              <MentorFeedbackForm
                studentId={selectedStudent.id}
                studentName={selectedStudent.name}
                progressSubmissionId="current-submission"
                onSubmit={handleFeedbackSubmit}
                onSave={handleFeedbackSave}
                loading={loading}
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
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Mentor Feedback</h1>
                  <p className="text-gray-600">Manage and provide feedback for your students</p>
                </div>
                
                <Buttons
                  variant="contained"
                  color="add"
                  onClick={() => {
                    setSelectedStudent({ id: 'new-student', name: 'New Student' });
                    setShowForm(true);
                  }}
                >
                  <Plus size={20} />
                  New Feedback
                </Buttons>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          {stats && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg border p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Feedbacks</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.totalFeedbacks}</p>
                    </div>
                    <FileText size={24} className="text-blue-600" />
                  </div>
                </div>
                
                <div className="bg-white rounded-lg border p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Average Rating</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.averageRating.toFixed(1)}</p>
                    </div>
                    <Star size={24} className="text-yellow-600" />
                  </div>
                </div>
                
                <div className="bg-white rounded-lg border p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Submitted</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.feedbacksByStatus.submitted}</p>
                    </div>
                    <CheckCircle size={24} className="text-green-600" />
                  </div>
                </div>
                
                <div className="bg-white rounded-lg border p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Drafts</p>
                      <p className="text-2xl font-bold text-gray-900">{stats.feedbacksByStatus.draft}</p>
                    </div>
                    <Edit size={24} className="text-yellow-600" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Filters and Search */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
            <div className="bg-white rounded-lg border p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Inputs.TextInput
                    name="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by student name or feedback content..."
                    className="w-full"
                  />
                </div>
                
                <div className="flex gap-4">
                  <Inputs.SelectInput
                    name="statusFilter"
                    value={statusFilter}
                    onChange={(value) => setStatusFilter(value as string)}
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'draft', label: 'Draft' },
                      { value: 'submitted', label: 'Submitted' },
                      { value: 'under_review', label: 'Under Review' },
                      { value: 'approved', label: 'Approved' }
                    ]}
                    className="min-w-[150px]"
                  />
                  
                  <Buttons variant="contained" color="default">
                    <Filter size={20} />
                    More Filters
                  </Buttons>
                </div>
              </div>
            </div>
          </div>

          {/* Feedback List */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
            <div className="space-y-4">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : filteredFeedbacks.length === 0 ? (
                <div className="bg-white rounded-lg border p-12 text-center">
                  <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No feedback found</h3>
                  <p className="text-gray-600 mb-6">Start by creating your first feedback or adjust your search criteria.</p>
                  <Buttons 
                    variant="contained" 
                    color="add" 
                    onClick={() => {
                      setSelectedStudent({ id: 'new-student', name: 'New Student' });
                      setShowForm(true);
                    }}
                  >
                    Create Feedback
                  </Buttons>
                </div>
              ) : (
                filteredFeedbacks.map((feedback) => (
                  <div key={feedback.id} className="bg-white rounded-lg border p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">{feedback.studentName}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(feedback.status)}`}>
                            {feedback.status.replace('_', ' ').toUpperCase()}
                          </span>
                          <div className="flex items-center gap-1">
                            <Star size={16} className="text-yellow-500" />
                            <span className={`font-semibold ${getRatingColor(feedback.overallRating)}`}>
                              {feedback.overallRating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                        
                        <p className="text-gray-600 mb-4 line-clamp-2">{feedback.overallComments}</p>
                        
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Calendar size={16} />
                            <span>{new Date(feedback.submittedAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock size={16} />
                            <span>{new Date(feedback.submittedAt).toLocaleTimeString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <User size={16} />
                            <span>{feedback.mentorName}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <Buttons
                          variant="text"
                          color="info"
                          onClick={() => router.push(`/dashboard/mentor/feedback/${feedback.id}`)}
                          title="View Details"
                          size="small"
                        >
                          <Eye size={20} />
                        </Buttons>
                        <Buttons
                          variant="text"
                          color="warning"
                          onClick={() => handleEditFeedback(feedback)}
                          title="Edit Feedback"
                          size="small"
                        >
                          <Edit size={20} />
                        </Buttons>
                        <Buttons
                          variant="text"
                          color="error"
                          onClick={() => handleDeleteFeedback(feedback.id)}
                          title="Delete Feedback"
                          size="small"
                        >
                          <Trash2 size={20} />
                        </Buttons>
                      </div>
                    </div>
                  </div>
                ))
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
