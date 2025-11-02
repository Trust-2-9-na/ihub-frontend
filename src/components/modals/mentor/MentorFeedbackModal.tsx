import React, { useState, useEffect } from 'react';
import { FileText, Star, MessageSquare, CheckCircle, X, Download, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Buttons } from '../../buttons/index';
import { mentorFeedbackApi } from '../../../lib/api/mentorFeedback';

interface ProgressReport {
  id: string | number;
  student_id?: number;
  studentId?: number;
  studentName: string;
  title: string;
  status: 'submitted' | 'reviewed';
  submittedAt: string;
  feedback: string | null;
  grade: string | null;
  needsFeedback: boolean;
  cohort_id?: number;
  mentor_cohort_id?: number;
  work_done?: string;
  planned_work?: string;
  next_week?: string;
  challenges?: string;
}

interface MentorFeedbackModalProps {
  report: ProgressReport;
  onClose: () => void;
  onComplete: (success: boolean) => void;
  itemId?: number; // For feedback on progress items/modules
  isTeamReport?: boolean; // Flag to indicate if this is a team report
}

export default function MentorFeedbackModal({ 
  report, 
  onClose, 
  onComplete,
  itemId,
  isTeamReport = false
}: MentorFeedbackModalProps) {
  const [feedbackData, setFeedbackData] = useState({
    comment: '',
    rating: undefined as number | undefined,
    recommendation: '',
    is_public: true, // Always true - feedback should be visible to student and supervisor
    strengths: '',
    improvements: '',
    nextSteps: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingFeedback, setExistingFeedback] = useState<any>(null);

  // Fetch existing feedback if available
  useEffect(() => {
    const fetchExistingFeedback = async () => {
      try {
        const studentId = report.student_id || report.studentId;
        if (studentId) {
          const response = await mentorFeedbackApi.getFeedbacks(studentId);
          if (response.success && response.data) {
            // Find feedback for this specific report
            const reportFeedback = response.data.find((fb: any) => {
              if (itemId) {
                return fb.item_id === itemId;
              }
              return fb.mentor_report_id?.toString() === report.id?.toString();
            });
            if (reportFeedback) {
              setExistingFeedback(reportFeedback);
              setFeedbackData({
                comment: reportFeedback.comment || '',
                rating: reportFeedback.rating || undefined,
                recommendation: reportFeedback.recommendation || '',
                is_public: true, // Always make it visible to student and supervisor
                strengths: '',
                improvements: '',
                nextSteps: ''
              });
            }
          }
        }
      } catch (err) {
        console.error('Error fetching existing feedback:', err);
      }
    };

    fetchExistingFeedback();
  }, [report.id, report.student_id, report.studentId, itemId]);

  const handleSave = async () => {
    if (!feedbackData.comment.trim()) {
      setError('Please provide feedback comment.');
      return;
    }

    if (!feedbackData.recommendation.trim()) {
      setError('Please provide recommendations.');
      return;
    }

    const studentId = report.student_id || report.studentId;
    const cohortId = report.cohort_id || report.mentor_cohort_id;

    if (!studentId || !cohortId) {
      setError('Missing student ID or cohort ID.');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const feedbackPayload = {
        mentor_report_id: isTeamReport ? undefined : (typeof report.id === 'string' ? parseInt(report.id) : report.id),
        item_id: itemId,
        student_id: studentId,
        mentor_cohort_id: cohortId,
        comment: feedbackData.comment,
        rating: feedbackData.rating ? parseFloat(feedbackData.rating.toString()) : undefined,
        recommendation: feedbackData.recommendation,
        is_public: true // Always true - feedback must be visible to student and supervisor
      };

      let response;
      if (existingFeedback) {
        // Update existing feedback
        response = await mentorFeedbackApi.updateFeedback(existingFeedback.id, {
          comment: feedbackPayload.comment,
          rating: feedbackPayload.rating,
          recommendation: feedbackPayload.recommendation,
          is_public: true // Always true - feedback must be visible to student and supervisor
        });
      } else {
        // Create new feedback
        response = await mentorFeedbackApi.createFeedback(feedbackPayload);
      }

      if (response.success) {
        onComplete(true);
      } else {
        setError(response.message || 'Failed to submit feedback.');
        onComplete(false);
      }
    } catch (err) {
      console.error('Error submitting feedback:', err);
      setError('An error occurred while submitting feedback.');
      onComplete(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Provide Feedback</h2>
              <p className="text-sm text-gray-600 mt-1">
                Review and provide feedback for {report.studentName}'s {isTeamReport ? 'team report' : 'progress report'}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Buttons variant="outlined" size="small">
                <Download size={16} className="mr-2" />
                Download Report
              </Buttons>
              <Buttons onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </Buttons>
            </div>
          </div>
        </div>

        {/* Report Info */}
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700">Student</h3>
              <p className="text-sm text-gray-900">{report.studentName}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700">Report Title</h3>
              <p className="text-sm text-gray-900">{report.title}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700">Submitted</h3>
              <p className="text-sm text-gray-900">{new Date(report.submittedAt).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 max-h-96 overflow-y-auto">
          <div className="space-y-6">
            {/* Report Content */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{report.title}</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Report Content</h4>
                <div className="text-sm text-gray-600 space-y-2">
                  {report.work_done && (
                    <div>
                      <p className="font-semibold text-gray-700 mb-1">Work Done:</p>
                      <p className="whitespace-pre-wrap">{report.work_done}</p>
                    </div>
                  )}
                  {report.planned_work && (
                    <div>
                      <p className="font-semibold text-gray-700 mb-1">Planned Work:</p>
                      <p className="whitespace-pre-wrap">{report.planned_work}</p>
                    </div>
                  )}
                  {report.next_week && (
                    <div>
                      <p className="font-semibold text-gray-700 mb-1">Next Week:</p>
                      <p className="whitespace-pre-wrap">{report.next_week}</p>
                    </div>
                  )}
                  {report.challenges && (
                    <div>
                      <p className="font-semibold text-gray-700 mb-1">Challenges:</p>
                      <p className="whitespace-pre-wrap">{report.challenges}</p>
                    </div>
                  )}
                  {!report.work_done && !report.planned_work && !report.next_week && !report.challenges && (
                    <p className="text-gray-400 italic">No report content available</p>
                  )}
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Rating Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating (1-5) <span className="text-gray-400">(Optional)</span>
              </label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setFeedbackData(prev => ({ ...prev, rating: prev.rating === rating ? undefined : rating }))}
                    className={`flex items-center justify-center w-12 h-12 rounded-lg border-2 transition-colors ${
                      feedbackData.rating === rating
                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                        : 'border-gray-300 hover:border-gray-400 text-gray-600'
                    }`}
                  >
                    <Star size={20} className={feedbackData.rating === rating ? 'fill-current' : ''} />
                    <span className="ml-1 font-medium">{rating}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Comment/Feedback */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Feedback Comment *
              </label>
              <textarea
                value={feedbackData.comment}
                onChange={(e) => setFeedbackData(prev => ({ ...prev, comment: e.target.value }))}
                placeholder="Provide detailed feedback on the student's progress..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Recommendations */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recommendations *
              </label>
              <textarea
                value={feedbackData.recommendation}
                onChange={(e) => setFeedbackData(prev => ({ ...prev, recommendation: e.target.value }))}
                placeholder="Provide recommendations for improvement and next steps..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            {/* Visibility Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <MessageSquare className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    Feedback Visibility
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    This feedback will be visible to:
                  </p>
                  <ul className="text-xs text-blue-700 mt-1 ml-4 list-disc space-y-0.5">
                    <li>The student who submitted this report</li>
                    <li>The supervisor(s) assigned to this cohort</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {feedbackData.rating && (
              <div className="flex items-center space-x-2">
                <Star size={16} className="text-yellow-500 fill-current" />
                <span>Rating: {feedbackData.rating}/5</span>
              </div>
            )}
            {existingFeedback && (
              <span className="text-xs text-gray-500 ml-4">Updating existing feedback</span>
            )}
          </div>
          <div className="flex space-x-3">
            <Buttons onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              disabled={saving}
            >
              Cancel
            </Buttons>
            <Buttons 
              variant="contained" 
              color="add"
              onClick={handleSave}
              disabled={!feedbackData.comment.trim() || !feedbackData.recommendation.trim() || saving}
            >
              {saving ? 'Saving...' : existingFeedback ? 'Update Feedback' : 'Submit Feedback'}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
