import React, { useState } from 'react';
import { FileText, Upload, X, Calendar, BookOpen, Target } from 'lucide-react';
import { Buttons } from '../../buttons/index';

interface StudentProgressSubmissionModalProps {
  cohortId: string;
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function StudentProgressSubmissionModal({ 
  cohortId, 
  onClose, 
  onComplete 
}: StudentProgressSubmissionModalProps) {
  const [submissionData, setSubmissionData] = useState({
    title: '',
    week: '',
    period: '',
    content: '',
    achievements: '',
    challenges: '',
    nextSteps: '',
    attachments: [] as File[],
    isDraft: false
  });
  const [saving, setSaving] = useState(false);

  const weeks = Array.from({ length: 16 }, (_, i) => `Week ${i + 1}`);
  const periods = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const handleInputChange = (field: string, value: any) => {
    setSubmissionData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSubmissionData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  const removeFile = (index: number) => {
    setSubmissionData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    if (!submissionData.title.trim() || !submissionData.content.trim()) {
      alert('Please fill in all required fields.');
      return;
    }

    try {
      setSaving(true);

      // Mock API call - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Submitting progress report:', {
        cohortId,
        ...submissionData
      });

      onComplete(true);
    } catch (err) {
      console.error('Error submitting progress report:', err);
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
              <h2 className="text-xl font-bold text-gray-900">Submit Progress Report</h2>
              <p className="text-sm text-gray-600 mt-1">
                Document your progress and achievements for cohort {cohortId}
              </p>
            </div>
            <Buttons onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </Buttons>
          </div>
        </div>

        {/* Form */}
        <div className="px-6 py-4 max-h-96 overflow-y-auto">
          <div className="space-y-6">
            {/* Title and Period */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Report Title *
                </label>
                <input
                  type="text"
                  value={submissionData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="e.g., Week 4 Progress Report"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Week
                </label>
                <select
                  value={submissionData.week}
                  onChange={(e) => handleInputChange('week', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Week</option>
                  {weeks.map((week) => (
                    <option key={week} value={week}>{week}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Period */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Period
              </label>
              <select
                value={submissionData.period}
                onChange={(e) => handleInputChange('period', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Period</option>
                {periods.map((period) => (
                  <option key={period} value={period}>{period}</option>
                ))}
              </select>
            </div>

            {/* Main Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Progress Summary *
              </label>
              <textarea
                value={submissionData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
                placeholder="Describe what you accomplished this period, including key milestones, completed tasks, and any significant progress made..."
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Achievements */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Key Achievements
              </label>
              <textarea
                value={submissionData.achievements}
                onChange={(e) => handleInputChange('achievements', e.target.value)}
                placeholder="List your main achievements, completed deliverables, and any notable accomplishments..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Challenges */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Challenges Faced
              </label>
              <textarea
                value={submissionData.challenges}
                onChange={(e) => handleInputChange('challenges', e.target.value)}
                placeholder="Describe any challenges, obstacles, or difficulties you encountered and how you addressed them..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Next Steps */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Next Steps
              </label>
              <textarea
                value={submissionData.nextSteps}
                onChange={(e) => handleInputChange('nextSteps', e.target.value)}
                placeholder="Outline your plans for the next period, upcoming tasks, and goals you want to achieve..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* File Attachments */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attachments
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4">
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <span className="mt-2 block text-sm font-medium text-gray-900">
                        Upload files
                      </span>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        multiple
                        className="sr-only"
                        onChange={handleFileUpload}
                        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                      />
                    </label>
                    <p className="mt-1 text-xs text-gray-500">
                      PDF, DOC, DOCX, TXT, JPG, PNG up to 10MB each
                    </p>
                  </div>
                </div>
              </div>

              {/* File List */}
              {submissionData.attachments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {submissionData.attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-gray-400" />
                        <span className="text-sm text-gray-900">{file.name}</span>
                        <span className="text-xs text-gray-500">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                      </div>
                      <Buttons
                        onClick={() => removeFile(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <X size={16} />
                      </Buttons>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Draft Option */}
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="draft"
                  checked={submissionData.isDraft}
                  onChange={(e) => handleInputChange('isDraft', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="draft" className="text-sm font-medium text-gray-700">
                  Save as draft (submit later)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {submissionData.attachments.length > 0 && (
              <span>{submissionData.attachments.length} file(s) attached</span>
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
              disabled={!submissionData.title.trim() || !submissionData.content.trim() || saving}
            >
              {saving ? 'Submitting...' : submissionData.isDraft ? 'Save as Draft' : 'Submit Report'}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
