import React, { useState } from 'react';
import { ProposalReview } from '../../types/proposalReview';
import { TextAreaInput, SelectInput, NumberInput } from '../../inputs';
import { Buttons } from '../../buttons/index';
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
    if (score >= 4) return 'text-success';
    if (score >= 3) return 'text-warning';
    return 'text-error';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 4) return 'Excellent';
    if (score >= 3) return 'Good';
    if (score >= 2) return 'Fair';
    if (score >= 1) return 'Poor';
    return 'Not Rated';
  };

  return (
    <div className="bg-background-primary rounded-xl shadow-soft border border-border-primary max-w-2xl mx-auto">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border-primary bg-gradient-primary">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary-700 rounded-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-text-primary">Review Proposal</h2>
            <p className="text-sm text-text-secondary">{proposal.title}</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Decision */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-3">
            Review Decision <span className="text-error">*</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { value: 'approve', label: 'Approve', color: 'success', icon: '✓', bgColor: 'bg-success/10', borderColor: 'border-success', textColor: 'text-success' },
              { value: 'request_revision', label: 'Request Revision', color: 'warning', icon: '↻', bgColor: 'bg-warning/10', borderColor: 'border-warning', textColor: 'text-warning' },
              { value: 'reject', label: 'Reject', color: 'error', icon: '✗', bgColor: 'bg-error/10', borderColor: 'border-error', textColor: 'text-error' }
            ].map((option) => (
              <label
                key={option.value}
                className={`relative flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all-fast ${
                  formData.decision === option.value
                    ? 'bg-primary-50 border-primary-700 border-2'
                    : 'border-border-primary hover:border-primary-300'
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
                      ? `bg-${option.color}`
                      : 'bg-text-tertiary'
                  }`}>
                    {option.icon}
                  </div>
                  <span className={`text-sm font-medium ${option.textColor}`}>{option.label}</span>
                </div>
              </label>
            ))}
          </div>
          {errors.decision && (
            <p className="text-sm text-error mt-1">{errors.decision}</p>
          )}
        </div>

        {/* Score */}
        <div>
          <label className="block text-sm font-medium text-text-primary mb-3">
            Overall Score (1-5) <span className="text-error">*</span>
          </label>
          <div className="flex items-center space-x-2">
            {[1, 2, 3, 4, 5].map((score) => (
              <Buttons key={score}
                type="button"
                onClick={() => handleInputChange('score', score)}
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-semibold transition-all-fast ${
                  formData.score === score
                    ? 'border-primary-700 bg-primary-700 text-white shadow-soft'
                    : 'border-border-primary text-text-primary hover:border-primary-300 hover:bg-primary-50'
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
            <p className="text-sm text-error mt-1">{errors.score}</p>
          )}
        </div>

        {/* Feedback */}
        <TextAreaInput
          label="Feedback"
          name="feedback"
          value={formData.feedback}
          onChange={(value) => handleInputChange('feedback', value)}
          rows={4}
          placeholder="Provide detailed feedback on the proposal..."
          required
          error={errors.feedback}
        />

        {/* Recommendations */}
        <TextAreaInput
          label="Recommendations"
          name="recommendations"
          value={formData.recommendations}
          onChange={(value) => handleInputChange('recommendations', value)}
          rows={3}
          placeholder="Any specific recommendations for improvement..."
        />

        {/* Actions */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-border-primary">
          <Buttons type="button"
            onClick={onCancel}
            className="px-6 py-2 text-sm font-medium text-text-secondary bg-background-primary border border-border-primary rounded-lg hover:bg-background-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all-fast"
          >
            Cancel
          </Buttons>
          <Buttons type="submit"
            disabled={loading}
            className="px-6 py-2 text-sm font-medium text-white bg-gradient-success rounded-lg hover:shadow-soft focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-success transition-all-fast disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Submitting...' : 'Submit Review'}
          </Buttons>
        </div>
      </form>
    </div>
  );
}
