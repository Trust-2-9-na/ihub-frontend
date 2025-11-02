import React, { useState } from 'react';
import { FileText, Star, MessageSquare, CheckCircle, X, Download, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Buttons } from '../../buttons/index';

interface ProgressReport {
  id: string;
  studentName: string;
  title: string;
  status: 'submitted' | 'reviewed';
  submittedAt: string;
  feedback: string | null;
  grade: string | null;
  needsFeedback: boolean;
}

interface MentorFeedbackModalProps {
  report: ProgressReport;
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function MentorFeedbackModal({ 
  report, 
  onClose, 
  onComplete 
}: MentorFeedbackModalProps) {
  const [feedbackData, setFeedbackData] = useState({
    feedback: report.feedback || '',
    grade: report.grade || '',
    status: report.status,
    additionalComments: '',
    strengths: '',
    improvements: '',
    nextSteps: ''
  });
  const [saving, setSaving] = useState(false);

  const grades = [
    { value: 'A+', label: 'A+ (Excellent)', color: 'text-green-600' },
    { value: 'A', label: 'A (Very Good)', color: 'text-green-600' },
    { value: 'B+', label: 'B+ (Good)', color: 'text-blue-600' },
    { value: 'B', label: 'B (Satisfactory)', color: 'text-blue-600' },
    { value: 'C+', label: 'C+ (Fair)', color: 'text-yellow-600' },
    { value: 'C', label: 'C (Below Average)', color: 'text-yellow-600' },
    { value: 'D', label: 'D (Poor)', color: 'text-red-600' },
    { value: 'F', label: 'F (Fail)', color: 'text-red-600' }
  ];

  const handleInputChange = (field: string, value: any) => {
    setFeedbackData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    if (!feedbackData.feedback.trim()) {
      alert('Please provide feedback.');
      return;
    }

    try {
      setSaving(true);

      // Mock API call - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Submitting mentor feedback:', {
        reportId: report.id,
        ...feedbackData
      });

      onComplete(true);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      onComplete(false);
    } finally {
      setSaving(false);
    }
  };

  const selectedGrade = grades.find(g => g.value === feedbackData.grade);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Provide Feedback</h2>
              <p className="text-sm text-gray-600 mt-1">
                Review and provide feedback for {report.studentName}'s progress report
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
                <div className="text-sm text-gray-600">
                  <p className="mb-2">
                    This is a mock progress report content. In a real implementation, 
                    this would contain the actual submitted report content from the student.
                  </p>
                  <p className="mb-2">
                    The student has made significant progress on their machine learning project, 
                    implementing the core algorithms and testing them with sample datasets.
                  </p>
                  <p>
                    They have also completed the literature review section and are now working 
                    on the experimental design phase.
                  </p>
                </div>
              </div>
            </div>

            {/* Grade Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Grade
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {grades.map((grade) => (
                  <Buttons variant="outlined" color="default" key={grade.value}
                    onClick={() => handleInputChange('grade', grade.value)}
                    className={`flex items-center justify-center space-x-2 p-3 rounded-lg border transition-colors ${
                      feedbackData.grade === grade.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Star size={16} className={grade.color} />
                    <span className="text-sm font-medium text-gray-700">{grade.value}</span>
                  </Buttons>
                ))}
              </div>
            </div>

            {/* Feedback */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Feedback *
              </label>
              <textarea
                value={feedbackData.feedback}
                onChange={(e) => handleInputChange('feedback', e.target.value)}
                placeholder="Provide detailed feedback on the student's progress..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Strengths */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Strengths
              </label>
              <textarea
                value={feedbackData.strengths}
                onChange={(e) => handleInputChange('strengths', e.target.value)}
                placeholder="What did the student do well?"
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Areas for Improvement */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Areas for Improvement
              </label>
              <textarea
                value={feedbackData.improvements}
                onChange={(e) => handleInputChange('improvements', e.target.value)}
                placeholder="What areas need improvement?"
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Next Steps */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Next Steps
              </label>
              <textarea
                value={feedbackData.nextSteps}
                onChange={(e) => handleInputChange('nextSteps', e.target.value)}
                placeholder="What should the student focus on next?"
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Additional Comments */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Comments
              </label>
              <textarea
                value={feedbackData.additionalComments}
                onChange={(e) => handleInputChange('additionalComments', e.target.value)}
                placeholder="Any additional comments or recommendations..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Status
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="status"
                    value="reviewed"
                    checked={feedbackData.status === 'reviewed'}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Mark as Reviewed</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="status"
                    value="needs_revision"
                    checked={feedbackData.status === 'needs_revision'}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="text-sm text-gray-700">Needs Revision</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {selectedGrade && (
              <div className="flex items-center space-x-2">
                <Star size={16} className={selectedGrade.color} />
                <span>Grade: {selectedGrade.value}</span>
              </div>
            )}
          </div>
          <div className="flex space-x-3">
            <Buttons onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Cancel
            </Buttons>
            <Buttons 
              variant="contained" 
              color="add"
              onClick={handleSave}
              disabled={!feedbackData.feedback.trim() || saving}
            >
              {saving ? 'Saving...' : 'Submit Feedback'}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
