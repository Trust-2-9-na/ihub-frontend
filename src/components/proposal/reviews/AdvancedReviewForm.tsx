import React, { useState } from 'react';
import { ProposalReview } from '../../types/proposalReview';

import { Buttons } from '../../buttons/index';
interface AdvancedReviewFormProps {
  proposal: ProposalReview;
  onSubmit: (reviewData: AdvancedReviewData) => Promise<boolean>;
  onCancel: () => void;
  loading?: boolean;
}

export interface AdvancedReviewData {
  decision: 'approve' | 'reject' | 'request_revision';
  overallScore: number;
  criteria: {
    technicalQuality: number;
    feasibility: number;
    innovation: number;
    presentation: number;
    methodology: number;
  };
  feedback: {
    strengths: string;
    weaknesses: string;
    suggestions: string;
    generalComments: string;
  };
  recommendations: string[];
  nextSteps: string;
}

const defaultFormData: AdvancedReviewData = {
  decision: 'approve',
  overallScore: 0,
  criteria: {
    technicalQuality: 0,
    feasibility: 0,
    innovation: 0,
    presentation: 0,
    methodology: 0,
  },
  feedback: {
    strengths: '',
    weaknesses: '',
    suggestions: '',
    generalComments: '',
  },
  recommendations: [],
  nextSteps: '',
};

export default function AdvancedReviewForm({ 
  proposal, 
  onSubmit, 
  onCancel, 
  loading = false 
}: AdvancedReviewFormProps) {
  const [formData, setFormData] = useState<AdvancedReviewData>(defaultFormData);
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalSteps = 4;

  const handleInputChange = (field: string, value: any) => {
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

  const handleCriteriaChange = (criterion: string, value: number) => {
    setFormData(prev => ({
      ...prev,
      criteria: {
        ...prev.criteria,
        [criterion]: value
      }
    }));
  };

  const handleFeedbackChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      feedback: {
        ...prev.feedback,
        [field]: value
      }
    }));
  };

  const handleRecommendationAdd = (recommendation: string) => {
    if (recommendation.trim()) {
      setFormData(prev => ({
        ...prev,
        recommendations: [...prev.recommendations, recommendation.trim()]
      }));
    }
  };

  const handleRecommendationRemove = (index: number) => {
    setFormData(prev => ({
      ...prev,
      recommendations: prev.recommendations.filter((_, i) => i !== index)
    }));
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (!formData.decision) {
          newErrors.decision = 'Please select a decision';
        }
        if (formData.overallScore === 0) {
          newErrors.overallScore = 'Please provide an overall score';
        }
        break;
      case 2:
        Object.entries(formData.criteria).forEach(([key, value]) => {
          if (value === 0) {
            newErrors[key] = 'Please rate this criterion';
          }
        });
        break;
      case 3:
        if (!formData.feedback.strengths.trim()) {
          newErrors.strengths = 'Please identify at least one strength';
        }
        if (!formData.feedback.weaknesses.trim()) {
          newErrors.weaknesses = 'Please identify at least one area for improvement';
        }
        break;
      case 4:
        if (!formData.nextSteps.trim()) {
          newErrors.nextSteps = 'Please provide next steps';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (validateStep(currentStep)) {
      const success = await onSubmit(formData);
      if (success) {
        // Reset form or close modal
        setFormData(defaultFormData);
        setCurrentStep(1);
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
    <div className="bg-background-primary rounded-xl shadow-soft border border-border-primary max-w-4xl mx-auto">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border-primary bg-gradient-primary">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-500 rounded-lg">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-text-primary">Advanced Review & Feedback</h2>
              <p className="text-sm text-text-secondary">Evaluate proposal: {proposal.title}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-text-tertiary">Step {currentStep} of {totalSteps}</span>
            <div className="w-32 bg-background-tertiary rounded-full h-2">
              <div 
                className="bg-gradient-primary h-2 rounded-full transition-all-fast"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="p-6">
        {currentStep === 1 && (
          <DecisionStep 
            formData={formData}
            onInputChange={handleInputChange}
            errors={errors}
          />
        )}

        {currentStep === 2 && (
          <CriteriaStep 
            formData={formData}
            onCriteriaChange={handleCriteriaChange}
            errors={errors}
          />
        )}

        {currentStep === 3 && (
          <FeedbackStep 
            formData={formData}
            onFeedbackChange={handleFeedbackChange}
            onRecommendationAdd={handleRecommendationAdd}
            onRecommendationRemove={handleRecommendationRemove}
            errors={errors}
          />
        )}

        {currentStep === 4 && (
          <SummaryStep 
            formData={formData}
            onInputChange={handleInputChange}
            errors={errors}
          />
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {currentStep > 1 && (
            <Buttons onClick={handlePrevious}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
            >
              Previous
            </Buttons>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          <Buttons onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all duration-200"
          >
            Cancel
          </Buttons>
          
          {currentStep < totalSteps ? (
            <Buttons onClick={handleNext}
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-md"
            >
              Next
            </Buttons>
          ) : (
            <Buttons onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Review'}
            </Buttons>
          )}
        </div>
      </div>
    </div>
  );
}

// Step 1: Decision
function DecisionStep({ 
  formData, 
  onInputChange, 
  errors 
}: { 
  formData: AdvancedReviewData; 
  onInputChange: (field: string, value: any) => void; 
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Decision</h3>
        
        {/* Decision Options */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { value: 'approve', label: 'Approve', color: 'green', icon: '✓' },
              { value: 'request_revision', label: 'Request Revision', color: 'yellow', icon: '↻' },
              { value: 'reject', label: 'Reject', color: 'red', icon: '✗' }
            ].map((option) => (
              <label
                key={option.value}
                className={`relative flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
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
                  onChange={(e) => onInputChange('decision', e.target.value)}
                  className="sr-only"
                />
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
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
            <p className="text-sm text-red-600">{errors.decision}</p>
          )}
        </div>

        {/* Overall Score */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Overall Score (1-5)
          </label>
          <div className="flex items-center space-x-2">
            {[1, 2, 3, 4, 5].map((score) => (
              <Buttons key={score}
                type="button"
                onClick={() => onInputChange('overallScore', score)}
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-semibold transition-all duration-200 ${
                  formData.overallScore === score
                    ? 'border-blue-500 bg-blue-500 text-white'
                    : 'border-gray-300 text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                {score}
              </Buttons>
            ))}
            {formData.overallScore > 0 && (
              <span className={`ml-3 text-sm font-medium ${getScoreColor(formData.overallScore)}`}>
                {getScoreLabel(formData.overallScore)}
              </span>
            )}
          </div>
          {errors.overallScore && (
            <p className="text-sm text-red-600 mt-1">{errors.overallScore}</p>
          )}
        </div>
      </div>
    </div>
  );
}

// Step 2: Criteria
function CriteriaStep({ 
  formData, 
  onCriteriaChange, 
  errors 
}: { 
  formData: AdvancedReviewData; 
  onCriteriaChange: (criterion: string, value: number) => void; 
  errors: Record<string, string>;
}) {
  const criteria = [
    { key: 'technicalQuality', label: 'Technical Quality', description: 'Accuracy and depth of technical content' },
    { key: 'feasibility', label: 'Feasibility', description: 'Practical implementation potential' },
    { key: 'innovation', label: 'Innovation', description: 'Novelty and creativity of approach' },
    { key: 'presentation', label: 'Presentation', description: 'Clarity and organization of presentation' },
    { key: 'methodology', label: 'Methodology', description: 'Soundness of research methods' }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Evaluation Criteria</h3>
        <p className="text-sm text-gray-600 mb-6">Rate each criterion on a scale of 1-5</p>
        
        <div className="space-y-6">
          {criteria.map((criterion) => (
            <div key={criterion.key} className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">{criterion.label}</h4>
                  <p className="text-xs text-gray-600">{criterion.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-medium ${getScoreColor(formData.criteria[criterion.key as keyof typeof formData.criteria])}`}>
                    {formData.criteria[criterion.key as keyof typeof formData.criteria] > 0 
                      ? getScoreLabel(formData.criteria[criterion.key as keyof typeof formData.criteria])
                      : 'Not rated'
                    }
                  </span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((score) => (
                  <Buttons key={score}
                    type="button"
                    onClick={() => onCriteriaChange(criterion.key, score)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-semibold transition-all duration-200 ${
                      formData.criteria[criterion.key as keyof typeof formData.criteria] === score
                        ? 'border-blue-500 bg-blue-500 text-white'
                        : 'border-gray-300 text-gray-700 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                  >
                    {score}
                  </Buttons>
                ))}
              </div>
              
              {errors[criterion.key] && (
                <p className="text-sm text-red-600 mt-2">{errors[criterion.key]}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Step 3: Feedback
function FeedbackStep({ 
  formData, 
  onFeedbackChange, 
  onRecommendationAdd, 
  onRecommendationRemove, 
  errors 
}: { 
  formData: AdvancedReviewData; 
  onFeedbackChange: (field: string, value: string) => void; 
  onRecommendationAdd: (recommendation: string) => void;
  onRecommendationRemove: (index: number) => void;
  errors: Record<string, string>;
}) {
  const [newRecommendation, setNewRecommendation] = useState('');

  const handleAddRecommendation = () => {
    if (newRecommendation.trim()) {
      onRecommendationAdd(newRecommendation);
      setNewRecommendation('');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Feedback</h3>
        
        <div className="space-y-6">
          {/* Strengths */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Strengths <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.feedback.strengths}
              onChange={(e) => onFeedbackChange('strengths', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="What are the key strengths of this proposal?"
            />
            {errors.strengths && (
              <p className="text-sm text-red-600 mt-1">{errors.strengths}</p>
            )}
          </div>

          {/* Weaknesses */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Areas for Improvement <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.feedback.weaknesses}
              onChange={(e) => onFeedbackChange('weaknesses', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="What areas need improvement?"
            />
            {errors.weaknesses && (
              <p className="text-sm text-red-600 mt-1">{errors.weaknesses}</p>
            )}
          </div>

          {/* Suggestions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Suggestions
            </label>
            <textarea
              value={formData.feedback.suggestions}
              onChange={(e) => onFeedbackChange('suggestions', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Any specific suggestions for improvement?"
            />
          </div>

          {/* General Comments */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              General Comments
            </label>
            <textarea
              value={formData.feedback.generalComments}
              onChange={(e) => onFeedbackChange('generalComments', e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              placeholder="Any additional comments or observations?"
            />
          </div>

          {/* Recommendations */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Recommendations
            </label>
            <div className="space-y-3">
              {formData.recommendations.map((rec, index) => (
                <div key={index} className="flex items-center space-x-2 p-2 bg-blue-50 rounded-lg">
                  <span className="text-sm text-gray-700 flex-1">{rec}</span>
                  <Buttons type="button"
                    onClick={() => onRecommendationRemove(index)}
                    className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </Buttons>
                </div>
              ))}
              
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newRecommendation}
                  onChange={(e) => setNewRecommendation(e.target.value)}
                  placeholder="Add a recommendation..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddRecommendation()}
                />
                <Buttons variant="contained" color="add" type="button"
                  onClick={handleAddRecommendation}
                  
                >
                  Add
                </Buttons>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Step 4: Summary
function SummaryStep({ 
  formData, 
  onInputChange, 
  errors 
}: { 
  formData: AdvancedReviewData; 
  onInputChange: (field: string, value: any) => void; 
  errors: Record<string, string>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Next Steps</h3>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Next Steps <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.nextSteps}
            onChange={(e) => onInputChange('nextSteps', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="What should the student do next? (e.g., revise specific sections, submit final version, etc.)"
          />
          {errors.nextSteps && (
            <p className="text-sm text-red-600 mt-1">{errors.nextSteps}</p>
          )}
        </div>

        {/* Review Summary */}
        <div className="mt-6 p-4 bg-gray-50 rounded-xl">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Review Summary</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Decision:</span>
              <span className={`font-medium ${
                formData.decision === 'approve' ? 'text-green-600' :
                formData.decision === 'request_revision' ? 'text-yellow-600' : 'text-red-600'
              }`}>
                {formData.decision === 'approve' ? 'Approve' :
                 formData.decision === 'request_revision' ? 'Request Revision' : 'Reject'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Overall Score:</span>
              <span className={`font-medium ${getScoreColor(formData.overallScore)}`}>
                {formData.overallScore}/5 ({getScoreLabel(formData.overallScore)})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Average Criteria Score:</span>
              <span className="font-medium text-gray-900">
                {(Object.values(formData.criteria).reduce((a, b) => a + b, 0) / Object.keys(formData.criteria).length).toFixed(1)}/5
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper functions
function getScoreColor(score: number) {
  if (score >= 4) return 'text-green-600';
  if (score >= 3) return 'text-yellow-600';
  return 'text-red-600';
}

function getScoreLabel(score: number) {
  if (score >= 4) return 'Excellent';
  if (score >= 3) return 'Good';
  if (score >= 2) return 'Fair';
  if (score >= 1) return 'Poor';
  return 'Not Rated';
}
