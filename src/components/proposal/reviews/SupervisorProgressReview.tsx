import React, { useState, useEffect } from "react";
import { 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  User, 
  Calendar, 
  Star, 
  MessageSquare, 
  FileText, 
  Download, 
  Send, 
  Save,
  ThumbsUp,
  ThumbsDown,
  Edit3,
  Eye,
  ChevronDown,
  ChevronUp,
  Award,
  Target,
  BookOpen,
  Users,
  TrendingUp
} from "lucide-react";
import { ProgressSubmissionForReview, SupervisorReview } from "../../types/supervisorReview";
import { Buttons } from '../../buttons/index';

interface SupervisorProgressReviewProps {
  submission: ProgressSubmissionForReview;
  onReviewSubmit: (review: Partial<SupervisorReview>) => void;
  onReviewSave: (review: Partial<SupervisorReview>) => void;
  loading?: boolean;
  existingReview?: SupervisorReview;
}

export default function SupervisorProgressReview({
  submission,
  onReviewSubmit,
  onReviewSave,
  loading = false,
  existingReview
}: SupervisorProgressReviewProps) {
  const [reviewData, setReviewData] = useState<Partial<SupervisorReview>>({
    scores: {
      academicProgress: existingReview?.scores.academicProgress || 0,
      projectProgress: existingReview?.scores.projectProgress || 0,
      skillsDevelopment: existingReview?.scores.skillsDevelopment || 0,
      mentorshipEngagement: existingReview?.scores.mentorshipEngagement || 0,
      personalDevelopment: existingReview?.scores.personalDevelopment || 0,
      overallPerformance: existingReview?.scores.overallPerformance || 0,
    },
    feedback: {
      academicFeedback: existingReview?.feedback.academicFeedback || "",
      projectFeedback: existingReview?.feedback.projectFeedback || "",
      skillsFeedback: existingReview?.feedback.skillsFeedback || "",
      mentorshipFeedback: existingReview?.feedback.mentorshipFeedback || "",
      personalFeedback: existingReview?.feedback.personalFeedback || "",
      strengths: existingReview?.feedback.strengths || "",
      areasForImprovement: existingReview?.feedback.areasForImprovement || "",
      recommendations: existingReview?.feedback.recommendations || "",
      generalComments: existingReview?.feedback.generalComments || "",
    },
    actions: {
      requiresRevision: existingReview?.actions.requiresRevision || false,
      revisionNotes: existingReview?.actions.revisionNotes || "",
      approvedForNextPhase: existingReview?.actions.approvedForNextPhase || false,
      needsMentorMeeting: existingReview?.actions.needsMentorMeeting || false,
      mentorMeetingNotes: existingReview?.actions.mentorMeetingNotes || "",
      additionalResources: existingReview?.actions.additionalResources || [],
      followUpRequired: existingReview?.actions.followUpRequired || false,
      followUpDate: existingReview?.actions.followUpDate || "",
    },
    status: existingReview?.status || 'under_review'
  });

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['overview', 'scores']));
  const [isDraft, setIsDraft] = useState(false);

  const handleScoreChange = (category: keyof NonNullable<SupervisorReview['scores']>, value: number) => {
    setReviewData(prev => ({
      ...prev,
      scores: {
        ...prev.scores!,
        [category]: value
      }
    }));
  };

  const handleFeedbackChange = (field: keyof NonNullable<SupervisorReview['feedback']>, value: string) => {
    setReviewData(prev => ({
      ...prev,
      feedback: {
        ...prev.feedback!,
        [field]: value
      }
    }));
  };

  const handleActionChange = (field: keyof NonNullable<SupervisorReview['actions']>, value: any) => {
    setReviewData(prev => ({
      ...prev,
      actions: {
        ...prev.actions!,
        [field]: value
      }
    }));
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const calculateOverallScore = () => {
    const scores = Object.values(reviewData.scores || {});
    const validScores = scores.filter(score => score > 0);
    if (validScores.length === 0) return 0;
    return Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length * 10) / 10;
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'text-success';
    if (score >= 3) return 'text-warning';
    return 'text-error';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-success/10 text-success';
      case 'needs_revision': return 'bg-warning/10 text-warning';
      case 'rejected': return 'bg-error/10 text-error';
      case 'under_review': return 'bg-info/10 text-info';
      default: return 'bg-background-tertiary text-text-tertiary';
    }
  };

  const renderScoreInput = (category: keyof NonNullable<SupervisorReview['scores']>, label: string, icon: React.ReactNode) => {
    const score = reviewData.scores?.[category] || 0;
    return (
      <div className="flex items-center justify-between p-4 bg-white rounded-lg border">
        <div className="flex items-center gap-3">
          {icon}
          <span className="font-medium text-gray-900">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <Buttons 
                key={value}
                variant="outlined" 
                color="default"
                type="button"
                onClick={() => handleScoreChange(category, value)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  score >= value
                    ? 'bg-primary-700 text-white'
                    : 'bg-background-tertiary text-text-tertiary hover:bg-background-secondary'
                }`}
              >
                {value}
              </Buttons>
            ))}
          </div>
          <span className={`text-lg font-bold min-w-[3rem] text-center ${getScoreColor(score)}`}>
            {score > 0 ? score.toFixed(1) : '-'}
          </span>
        </div>
      </div>
    );
  };

  const renderSubmissionSection = (title: string, data: any, icon: React.ReactNode) => {
    return (
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center gap-3 mb-4">
          {icon}
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
        <div className="space-y-4">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="border-b border-gray-100 pb-3 last:border-b-0">
              <dt className="text-sm font-medium text-gray-600 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {typeof value === 'string' ? value : JSON.stringify(value)}
              </dd>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Progress Review</h1>
            <p className="text-gray-600">Review student progress submission</p>
          </div>
          <div className="flex items-center gap-4">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(reviewData.status || 'pending')}`}>
              {reviewData.status?.replace('_', ' ').toUpperCase()}
            </div>
            <div className="text-sm text-gray-500">
              <Clock size={16} className="inline mr-1" />
              Submitted {new Date(submission.submittedAt).toLocaleDateString()}
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <User size={20} className="text-gray-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">{submission.studentName}</p>
              <p className="text-sm text-gray-500">{submission.studentEmail}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Users size={20} className="text-gray-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">{submission.cohortName}</p>
              <p className="text-sm text-gray-500">Cohort</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar size={20} className="text-gray-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                {new Date(submission.submittedAt).toLocaleDateString()}
              </p>
              <p className="text-sm text-gray-500">Submission Date</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview', icon: Eye },
            { id: 'scores', label: 'Scores', icon: Star },
            { id: 'feedback', label: 'Feedback', icon: MessageSquare },
            { id: 'actions', label: 'Actions', icon: Target },
            { id: 'submission', label: 'Submission Details', icon: FileText }
          ].map(({ id, label, icon: Icon }) => (
            <Buttons variant="outlined" color="default" key={id}
              type="button"
              onClick={() => toggleSection(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                expandedSections.has(id)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Icon size={16} />
              {label}
              {expandedSections.has(id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </Buttons>
          ))}
        </div>
      </div>

      {/* Overview Section */}
      {expandedSections.has('overview') && (
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-3xl font-bold text-blue-600">{calculateOverallScore()}</div>
              <div className="text-sm text-blue-600">Overall Score</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-3xl font-bold text-green-600">
                {submission.academicProgress.coursesCompleted}/{submission.academicProgress.totalCourses}
              </div>
              <div className="text-sm text-green-600">Courses Completed</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-3xl font-bold text-purple-600">
                {submission.projectProgress.milestonesCompleted}/{submission.projectProgress.totalMilestones}
              </div>
              <div className="text-sm text-purple-600">Project Milestones</div>
            </div>
          </div>
        </div>
      )}

      {/* Scores Section */}
      {expandedSections.has('scores') && (
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Review Scores</h3>
          <div className="space-y-4">
            {renderScoreInput('academicProgress', 'Academic Progress', <BookOpen size={20} className="text-blue-600" />)}
            {renderScoreInput('projectProgress', 'Project Progress', <Target size={20} className="text-green-600" />)}
            {renderScoreInput('skillsDevelopment', 'Skills Development', <Award size={20} className="text-purple-600" />)}
            {renderScoreInput('mentorshipEngagement', 'Mentorship Engagement', <Users size={20} className="text-orange-600" />)}
            {renderScoreInput('personalDevelopment', 'Personal Development', <TrendingUp size={20} className="text-pink-600" />)}
            {renderScoreInput('overallPerformance', 'Overall Performance', <Star size={20} className="text-yellow-600" />)}
          </div>
        </div>
      )}

      {/* Feedback Section */}
      {expandedSections.has('feedback') && (
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Detailed Feedback</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Academic Progress Feedback
              </label>
              <textarea
                value={reviewData.feedback?.academicFeedback || ''}
                onChange={(e) => handleFeedbackChange('academicFeedback', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Provide feedback on academic progress..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Progress Feedback
              </label>
              <textarea
                value={reviewData.feedback?.projectFeedback || ''}
                onChange={(e) => handleFeedbackChange('projectFeedback', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Provide feedback on project progress..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Strengths
              </label>
              <textarea
                value={reviewData.feedback?.strengths || ''}
                onChange={(e) => handleFeedbackChange('strengths', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={2}
                placeholder="Highlight student strengths..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Areas for Improvement
              </label>
              <textarea
                value={reviewData.feedback?.areasForImprovement || ''}
                onChange={(e) => handleFeedbackChange('areasForImprovement', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={2}
                placeholder="Identify areas for improvement..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recommendations
              </label>
              <textarea
                value={reviewData.feedback?.recommendations || ''}
                onChange={(e) => handleFeedbackChange('recommendations', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={2}
                placeholder="Provide specific recommendations..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                General Comments
              </label>
              <textarea
                value={reviewData.feedback?.generalComments || ''}
                onChange={(e) => handleFeedbackChange('generalComments', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Any additional comments..."
              />
            </div>
          </div>
        </div>
      )}

      {/* Actions Section */}
      {expandedSections.has('actions') && (
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Review Actions</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900">Requires Revision</h4>
                <p className="text-sm text-gray-600">Student needs to revise and resubmit</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={reviewData.actions?.requiresRevision || false}
                  onChange={(e) => handleActionChange('requiresRevision', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            {reviewData.actions?.requiresRevision && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Revision Notes
                </label>
                <textarea
                  value={reviewData.actions?.revisionNotes || ''}
                  onChange={(e) => handleActionChange('revisionNotes', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Specify what needs to be revised..."
                />
              </div>
            )}
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900">Approved for Next Phase</h4>
                <p className="text-sm text-gray-600">Student can proceed to next phase</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={reviewData.actions?.approvedForNextPhase || false}
                  onChange={(e) => handleActionChange('approvedForNextPhase', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-medium text-gray-900">Needs Mentor Meeting</h4>
                <p className="text-sm text-gray-600">Schedule meeting with mentor</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={reviewData.actions?.needsMentorMeeting || false}
                  onChange={(e) => handleActionChange('needsMentorMeeting', e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Submission Details Section */}
      {expandedSections.has('submission') && (
        <div className="space-y-6">
          {renderSubmissionSection('Academic Progress', submission.academicProgress, <BookOpen size={20} className="text-blue-600" />)}
          {renderSubmissionSection('Project Progress', submission.projectProgress, <Target size={20} className="text-green-600" />)}
          {renderSubmissionSection('Skills Development', submission.skillsDevelopment, <Award size={20} className="text-purple-600" />)}
          {renderSubmissionSection('Mentorship & Collaboration', submission.mentorship, <Users size={20} className="text-orange-600" />)}
          {renderSubmissionSection('Personal Development', submission.personalDevelopment, <TrendingUp size={20} className="text-pink-600" />)}
          {renderSubmissionSection('Future Planning', submission.futurePlanning, <Calendar size={20} className="text-indigo-600" />)}
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Buttons
              type="button"
              variant="outlined"
              color="default"
              onClick={() => {
                setIsDraft(true);
                onReviewSave(reviewData);
              }}
              disabled={loading}
            >
              <Save size={16} />
              Save as Draft
            </Buttons>
            
            <Buttons
              type="button"
              variant="contained"
              color="success"
              onClick={() => {
                setIsDraft(false);
                onReviewSubmit({ ...reviewData, status: 'approved' });
              }}
              disabled={loading}
            >
              <ThumbsUp size={16} />
              Approve
            </Buttons>
            
            <Buttons
              type="button"
              variant="contained"
              color="error"
              onClick={() => {
                setIsDraft(false);
                onReviewSubmit({ ...reviewData, status: 'needs_revision' });
              }}
              disabled={loading}
            >
              <Edit3 size={16} />
              Request Revision
            </Buttons>
          </div>
          
          <div className="text-sm text-gray-500">
            Overall Score: <span className="font-bold text-lg">{calculateOverallScore()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

