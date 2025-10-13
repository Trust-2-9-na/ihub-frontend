import React, { useState } from 'react';
import { ProposalReview } from '../../types/proposalReview';

import { Buttons } from '../buttons/index';
interface SimpleReviewFormProps {
  proposal: ProposalReview;
  onSubmit: (reviewData: SimpleReviewData) => Promise<boolean>;
  onCancel: () => void;
  loading?: boolean;
}

export interface SimpleReviewData {
  decision: 'approve' | 'reject' | 'request_revision';
  score: number;
  feedback: string;
  recommendations: string;
}

export default function SimpleReviewForm({ 
  proposal, 
  onSubmit, 
  onCancel, 
  loading = false 
}: SimpleReviewFormProps) {
  const [formData, setFormData] = useState<SimpleReviewData>({
    decision: 'approve',
    score: 0,
    feedback: '',
    recommendations: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: keyof SimpleReviewData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.decision) {
      newErrors.decision = 'Please select a decision';
    }
    if (formData.score === 0) {
      newErrors.score = 'Please provide a score';
    }
    if (!formData.feedback.trim()) {
      newErrors.feedback = 'Please provide feedback';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      const success = await onSubmit(formData);
      if (success) {
        // Reset form
        setFormData({
          decision: 'approve',
          score: 0,
          feedback: '',
          recommendations: ''
        });
      }
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'text-green-600';
    if (score >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 4) return 'Excellent';
    if (score >= 3) return 'Good';
    if (score >= 2) return 'Fair';
    if (score >= 1) return 'Poor';
    return 'Not Rated';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 max-w-2xl mx-auto">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Review Proposal</h2>
            <p className="text-sm text-gray-600">{proposal.title}</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Decision */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Review Decision <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { value: 'approve', label: 'Approve', color: 'green', icon: '✓' },
              { value: 'request_revision', label: 'Request Revision', color: 'yellow', icon: '↻' },
              { value: 'reject', label: 'Reject', color: 'red', icon: '✗' }
            ].map((option) => (
              <label
                key={option.value}
                className={`relative flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                  formData.decision === option.value
                    ? `border-${option.color}-500 bg-${option.color}-50`
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="decision"
                  value={option.value}
                  checked={formData.decision === option.value}
                  onChange={(e) => handleInputChange('decision', e.target.value)}
                  className="sr-only"
                />
                <div className="flex items-center space-x-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                    formData.decision === option.value
                      ? `bg-${option.color}-500`
                      : 'bg-gray-300'
                  }`}>
                    {option.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-900">{option.label}</span>
                </div>
              </label>
            ))}
          </div>
          {errors.decision && (
            <p className="text-sm text-red-600 mt-1">{errors.decision}</p>
          )}
        </div>

        {/* Score */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Overall Score (1-5) <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center space-x-2">
            {[1, 2, 3, 4, 5].map((score) => (
              <Buttons key={score}
                type="button"
                onClick={() => handleInputChange('score', score)}
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-semibold transition-all duration-200 ${
                  formData.score === score
                    ? 'border-blue-500 bg-blue-500 text-white'
                    : 'border-gray-300 text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                {score}
              </Buttons>
            ))}
            {formData.score > 0 && (
              <span className={`ml-3 text-sm font-medium ${getScoreColor(formData.score)}`}>
                {getScoreLabel(formData.score)}
              </span>
            )}
          </div>
          {errors.score && (
            <p className="text-sm text-red-600 mt-1">{errors.score}</p>
          )}
        </div>

        {/* Feedback */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Feedback <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.feedback}
            onChange={(e) => handleInputChange('feedback', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="Provide detailed feedback on the proposal..."
          />
          {errors.feedback && (
            <p className="text-sm text-red-600 mt-1">{errors.feedback}</p>
          )}
        </div>

        {/* Recommendations */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recommendations
          </label>
          <textarea
            value={formData.recommendations}
            onChange={(e) => handleInputChange('recommendations', e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="Any specific recommendations for improvement..."
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
          <Buttons type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200"
          >
            Cancel
          </Buttons>
          <Buttons type="submit"
            disabled={loading}
            className="px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Submitting...' : 'Submit Review'}
          </Buttons>
        </div>
      </form>
    </div>
  );
}
