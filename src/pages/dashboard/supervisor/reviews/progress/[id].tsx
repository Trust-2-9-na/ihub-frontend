import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import RoleRedirect from '../../../../../guards/RoleRedirect';
import { SupervisorProgressReview } from '../../../../../components/proposal/reviews';
import { CommentSection } from '../../../../../components/common';
import { ProgressSubmissionForReview, SupervisorReview } from '../../../../../types/supervisorReview';
import { Comment, CommentThread } from '../../../../../types/comments';
import Toast from '../../../../../components/common/Toast';
import { ArrowLeft, Download, FileText, Clock, User, Calendar } from 'lucide-react';

import { Buttons } from '../../../../../components/buttons';

export default function SupervisorProgressReviewPage() {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(false);
  const [submission, setSubmission] = useState<ProgressSubmissionForReview | null>(null);
  const [existingReview, setExistingReview] = useState<SupervisorReview | undefined>(undefined);
  const [comments, setComments] = useState<CommentThread[]>([]);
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
      fetchSubmissionData();
      fetchComments();
    }
  }, [id]);

  const fetchSubmissionData = async () => {
    setLoading(true);
    try {
      // Mock data - replace with actual API call
      const mockSubmission: ProgressSubmissionForReview = {
        id: id as string,
        studentId: 'student-123',
        studentName: 'Alice Johnson',
        studentEmail: 'alice.johnson@student.edu',
        cohortId: 'cohort-2024',
        cohortName: 'Computer Science 2024',
        submittedAt: '2024-03-15T10:30:00Z',
        status: 'submitted',
        
        academicProgress: {
          coursesCompleted: 8,
          totalCourses: 12,
          gpa: 3.8,
          currentSemester: 'Fall 2024',
          academicChallenges: 'Balancing coursework with project work has been challenging, but I\'ve developed better time management skills.',
          academicGoals: 'Complete remaining courses with high grades and focus on advanced topics in machine learning.'
        },
        
        projectProgress: {
          projectTitle: 'AI-Powered Learning Management System',
          projectDescription: 'Developing an intelligent system that adapts to student learning patterns and provides personalized recommendations.',
          milestonesCompleted: 4,
          totalMilestones: 6,
          currentPhase: 'development',
          challenges: 'Integrating multiple AI models and ensuring data privacy compliance.',
          nextSteps: 'Complete user interface development and begin testing phase.',
          deliverables: 'System architecture document, prototype, user interface mockups, and initial testing results.'
        },
        
        skillsDevelopment: {
          technicalSkills: 'Python, React, Node.js, Machine Learning, Data Analysis, SQL, Git',
          softSkills: 'Project Management, Team Collaboration, Communication, Problem Solving, Leadership',
          newSkillsLearned: 'Advanced React patterns, Machine Learning model deployment, API design',
          skillsToImprove: 'Database optimization, DevOps practices, Advanced algorithms',
          certifications: 'AWS Cloud Practitioner (in progress), Google Data Analytics Certificate'
        },
        
        mentorship: {
          mentorFeedback: 'Alice shows excellent progress and initiative. Her technical skills have improved significantly.',
          mentorRating: 4,
          collaborationWithPeers: 'Active participant in group projects, helps other students with technical challenges.',
          leadershipOpportunities: 'Led the frontend development team for our group project.',
          networkingEvents: 'Attended 3 tech meetups and 1 conference this semester.'
        },
        
        personalDevelopment: {
          timeManagement: 4,
          workLifeBalance: 3,
          stressLevel: 3,
          personalGoals: 'Improve work-life balance and develop better stress management techniques.',
          personalChallenges: 'Sometimes overcommitting to projects, need to learn to say no.',
          achievements: 'Completed 2 side projects, maintained GPA above 3.5, helped 5 classmates with assignments.'
        },
        
        futurePlanning: {
          careerGoals: 'Become a full-stack developer with expertise in AI/ML, work at a tech company that values innovation.',
          internshipPlans: 'Applied to 8 companies for summer internship, focusing on AI/ML roles.',
          furtherEducation: 'Considering Master\'s in Computer Science with focus on AI.',
          skillDevelopmentPlan: 'Learn advanced ML algorithms, improve system design skills, gain cloud computing experience.'
        },
        
        attachments: [
          {
            id: 'att-1',
            name: 'Project_Architecture.pdf',
            url: '/files/project-architecture.pdf',
            type: 'document',
            uploadedAt: '2024-03-15T10:30:00Z'
          },
          {
            id: 'att-2',
            name: 'Code_Samples.zip',
            url: '/files/code-samples.zip',
            type: 'document',
            uploadedAt: '2024-03-15T10:30:00Z'
          }
        ]
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSubmission(mockSubmission);
    } catch (error) {
      console.error('Error fetching submission:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to load submission data'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      // Mock comments data - replace with actual API call
      const mockComments: CommentThread[] = [
        {
          comment: {
            id: 'comment-1',
            progressSubmissionId: id as string,
            authorId: 'student-123',
            authorName: 'Alice Johnson',
            authorRole: 'student',
            authorEmail: 'alice.johnson@student.edu',
            content: 'Thank you for the detailed feedback! I\'ll work on improving the data visualization aspects you mentioned. I have a few questions about the recommended algorithms - should I focus on any specific ones first?',
            isEdited: false,
            createdAt: '2024-03-15T11:30:00Z',
            updatedAt: '2024-03-15T11:30:00Z',
            reactions: [
              { id: 'r1', commentId: 'comment-1', userId: 'supervisor-1', userName: 'Dr. Smith', reactionType: 'like', createdAt: '2024-03-15T12:00:00Z' }
            ],
            isPinned: false,
            isResolved: false
          },
          replies: [
            {
              id: 'reply-1',
              progressSubmissionId: id as string,
              authorId: 'supervisor-1',
              authorName: 'Dr. Smith',
              authorRole: 'supervisor',
              authorEmail: 'dr.smith@university.edu',
              content: 'I\'d recommend starting with Random Forest for classification tasks and LSTM for time series data. These are well-documented and have good performance for your use case.',
              isEdited: false,
              createdAt: '2024-03-15T12:15:00Z',
              updatedAt: '2024-03-15T12:15:00Z',
              reactions: [],
              isPinned: false,
              isResolved: false
            }
          ],
          totalReplies: 1
        },
        {
          comment: {
            id: 'comment-2',
            progressSubmissionId: id as string,
            authorId: 'mentor-1',
            authorName: 'Sarah Chen',
            authorRole: 'mentor',
            authorEmail: 'sarah.chen@company.com',
            content: 'Alice has been making excellent progress on the project. Her code quality has improved significantly, and she\'s been proactive in seeking help when needed. I think she\'s ready for more complex challenges.',
            isEdited: false,
            createdAt: '2024-03-15T14:20:00Z',
            updatedAt: '2024-03-15T14:20:00Z',
            reactions: [
              { id: 'r2', commentId: 'comment-2', userId: 'supervisor-1', userName: 'Dr. Smith', reactionType: 'love', createdAt: '2024-03-15T14:30:00Z' }
            ],
            isPinned: true,
            isResolved: false
          },
          replies: [],
          totalReplies: 0
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      setComments(mockComments);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleCommentSubmit = async (content: string, parentId?: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newComment: Comment = {
        id: `comment-${Date.now()}`,
        progressSubmissionId: id as string,
        authorId: 'current-user-id',
        authorName: 'Current User',
        authorRole: 'supervisor',
        authorEmail: 'current@user.com',
        content,
        parentId,
        isEdited: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        reactions: [],
        isPinned: false,
        isResolved: false
      };

      if (parentId) {
        setComments(prev => prev.map(thread => 
          thread.comment.id === parentId 
            ? { ...thread, replies: [...thread.replies, newComment], totalReplies: thread.totalReplies + 1 }
            : thread
        ));
      } else {
        setComments(prev => [...prev, { comment: newComment, replies: [], totalReplies: 0 }]);
      }

      setToast({
        show: true,
        type: 'success',
        message: 'Comment added successfully!'
      });
    } catch (error) {
      console.error('Error submitting comment:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to add comment. Please try again.'
      });
    }
  };

  const handleCommentEdit = async (commentId: string, content: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setComments(prev => prev.map(thread => ({
        ...thread,
        comment: thread.comment.id === commentId 
          ? { ...thread.comment, content, isEdited: true, updatedAt: new Date().toISOString() }
          : thread.comment,
        replies: thread.replies.map(reply => 
          reply.id === commentId 
            ? { ...reply, content, isEdited: true, updatedAt: new Date().toISOString() }
            : reply
        )
      })));

      setToast({
        show: true,
        type: 'success',
        message: 'Comment updated successfully!'
      });
    } catch (error) {
      console.error('Error editing comment:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to update comment. Please try again.'
      });
    }
  };

  const handleCommentDelete = async (commentId: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setComments(prev => prev.filter(thread => 
        thread.comment.id !== commentId
      ).map(thread => ({
        ...thread,
        replies: thread.replies.filter(reply => reply.id !== commentId),
        totalReplies: thread.replies.filter(reply => reply.id !== commentId).length
      })));

      setToast({
        show: true,
        type: 'success',
        message: 'Comment deleted successfully!'
      });
    } catch (error) {
      console.error('Error deleting comment:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to delete comment. Please try again.'
      });
    }
  };

  const handleCommentPin = async (commentId: string, isPinned: boolean) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setComments(prev => prev.map(thread => ({
        ...thread,
        comment: thread.comment.id === commentId 
          ? { ...thread.comment, isPinned }
          : thread.comment
      })));

      setToast({
        show: true,
        type: 'success',
        message: `Comment ${isPinned ? 'pinned' : 'unpinned'} successfully!`
      });
    } catch (error) {
      console.error('Error pinning comment:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to update comment. Please try again.'
      });
    }
  };

  const handleCommentResolve = async (commentId: string, isResolved: boolean) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setComments(prev => prev.map(thread => ({
        ...thread,
        comment: thread.comment.id === commentId 
          ? { ...thread.comment, isResolved, resolvedAt: isResolved ? new Date().toISOString() : undefined }
          : thread.comment
      })));

      setToast({
        show: true,
        type: 'success',
        message: `Comment ${isResolved ? 'resolved' : 'unresolved'} successfully!`
      });
    } catch (error) {
      console.error('Error resolving comment:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to update comment. Please try again.'
      });
    }
  };

  const handleReactionToggle = async (commentId: string, reactionType: string) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      console.log('Reaction toggled:', commentId, reactionType);
    } catch (error) {
      console.error('Error toggling reaction:', error);
    }
  };

  const handleReviewSubmit = async (review: Partial<SupervisorReview>) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Review submitted:', review);
      
      setToast({
        show: true,
        type: 'success',
        message: 'Review submitted successfully!'
      });
      
      // Redirect to reviews list after successful submission
      setTimeout(() => {
        router.push('/dashboard/supervisor/reviews');
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting review:', error);
      setToast({
        show: true,
        type: 'error',
        message: 'Failed to submit review. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSave = async (review: Partial<SupervisorReview>) => {
    setLoading(true);
    try {
      // Simulate API call for draft save
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Review saved as draft:', review);
      
      setToast({
        show: true,
        type: 'info',
        message: 'Review saved as draft!'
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

  if (loading && !submission) {
    return (
      <RoleRedirect allowedRoles={["supervisor"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  if (!submission) {
    return (
      <RoleRedirect allowedRoles={["supervisor"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Submission Not Found</h2>
              <p className="text-gray-600 mb-6">The requested progress submission could not be found.</p>
              <Buttons 
                variant="contained" 
                color="primary" 
                onClick={() => router.push('/dashboard/supervisor/reviews')}
              >
                Back to Reviews
              </Buttons>
            </div>
          </div>
        </DashboardLayout>
      </RoleRedirect>
    );
  }

  return (
    <RoleRedirect allowedRoles={["supervisor"]}>
      <DashboardLayout>
        <div className="min-h-screen bg-gray-50">
          {/* Page Header */}
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Buttons variant="outlined" color="default" onClick={() => router.back()}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ArrowLeft size={20} />
                  </Buttons>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">Progress Review</h1>
                    <p className="text-gray-600">Review student progress submission</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Clock size={16} />
                    <span>Submitted {new Date(submission.submittedAt).toLocaleDateString()}</span>
                  </div>
                  
                  {submission.attachments && submission.attachments.length > 0 && (
                    <Buttons variant="contained" color="default">
                      <Download size={16} />
                      Download Files
                    </Buttons>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Review Interface */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="space-y-8">
              <SupervisorProgressReview
                submission={submission}
                onReviewSubmit={handleReviewSubmit}
                onReviewSave={handleReviewSave}
                loading={loading}
                existingReview={existingReview}
              />
              
              {/* Comments Section */}
              <CommentSection
                progressSubmissionId={id as string}
                onCommentSubmit={handleCommentSubmit}
                onCommentEdit={handleCommentEdit}
                onCommentDelete={handleCommentDelete}
                onCommentPin={handleCommentPin}
                onCommentResolve={handleCommentResolve}
                onReactionToggle={handleReactionToggle}
                loading={loading}
                comments={comments}
              />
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
