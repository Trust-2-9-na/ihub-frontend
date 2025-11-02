import React, { useState, useEffect } from 'react';
import { MessageSquare, Star, User, Calendar, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { mentorFeedbackApi } from '../../lib/api/mentorFeedback';
import { apiClient } from '../../lib/api/apiClient';

interface MentorFeedbackDisplayProps {
  reportId: string | number;
  studentId?: number;
  reportType?: 'individual' | 'team';
  showHeader?: boolean;
  className?: string;
}

export default function MentorFeedbackDisplay({
  reportId,
  studentId,
  reportType = 'individual',
  showHeader = true,
  className = ''
}: MentorFeedbackDisplayProps) {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedFeedback, setExpandedFeedback] = useState<number | null>(null);

  useEffect(() => {
    if (studentId) {
      fetchFeedbacks();
    }
  }, [reportId, studentId, reportType]);

  const fetchFeedbacks = async () => {
    if (!studentId) return;

    try {
      setLoading(true);
      setError(null);

      // Get current user role to use the correct endpoint
      const currentUser = apiClient.getCurrentUser();
      const userRole = currentUser?.role || '';
      
      const response = await mentorFeedbackApi.getFeedbacks(studentId, userRole);
      
      if (response.success && response.data) {
        // Filter feedbacks for this specific report
        const reportFeedbacks = response.data.filter((fb: any) => {
          if (reportType === 'team') {
            // For team reports, check if feedback is related to the team report
            return fb.mentor_report_id?.toString() === reportId?.toString() || 
                   fb.item_id?.toString() === reportId?.toString();
          } else {
            // For individual reports, match by report ID
            return fb.mentor_report_id?.toString() === reportId?.toString();
          }
        });

        setFeedbacks(reportFeedbacks);
      } else {
        setFeedbacks([]);
      }
    } catch (err) {
      console.error('Error fetching mentor feedbacks:', err);
      setError('Failed to load mentor feedback');
      setFeedbacks([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`${className}`}>
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-500 border-t-transparent"></div>
          <span className="ml-2 text-sm text-gray-600">Loading feedback...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${className}`}>
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  if (feedbacks.length === 0) {
    return (
      <div className={`${className}`}>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
          <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600">No mentor feedback available for this report</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      {showHeader && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-blue-600" />
            Mentor Feedback
          </h3>
          <span className="text-xs text-gray-500">
            {feedbacks.length} {feedbacks.length === 1 ? 'feedback' : 'feedbacks'}
          </span>
        </div>
      )}

      <div className="space-y-3">
        {feedbacks.map((feedback) => (
          <div
            key={feedback.id}
            className="bg-blue-50 border border-blue-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-gray-900">
                      {feedback.mentor_name || 'Mentor'}
                    </span>
                  </div>
                  {feedback.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-sm font-semibold text-gray-700">
                        {feedback.rating}/5
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(feedback.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="mt-2">
                  <p className="text-sm font-medium text-gray-700 mb-1">Comment:</p>
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">
                    {feedback.comment}
                  </p>
                </div>

                {expandedFeedback === feedback.id ? (
                  <>
                    {feedback.recommendation && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700 mb-1">Recommendations:</p>
                        <p className="text-sm text-gray-800 whitespace-pre-wrap">
                          {feedback.recommendation}
                        </p>
                      </div>
                    )}
                    {feedback.item_name && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-600">
                          Feedback on: <span className="font-medium">{feedback.item_name}</span>
                        </p>
                      </div>
                    )}
                    <button
                      onClick={() => setExpandedFeedback(null)}
                      className="mt-2 text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <ChevronUp className="h-3 w-3" />
                      Show less
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setExpandedFeedback(feedback.id)}
                    className="mt-2 text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    <ChevronDown className="h-3 w-3" />
                    Show more
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

