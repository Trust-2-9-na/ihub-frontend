import React, { useState, useEffect } from "react";
import { 
  Star, 
  Target, 
  Users, 
  BookOpen, 
  TrendingUp, 
  MessageSquare, 
  Award, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Save,
  Send,
  Plus,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  Upload
} from "lucide-react";
import { MentorFeedbackFormData, MentorFeedback } from "../../types/mentorFeedback";
import { Buttons } from '../buttons/index';
import FormField from '../forms/FormField';
import styles from "../../styles/componentStyles/MentorFeedback.module.css";

interface MentorFeedbackFormProps {
  studentId: string;
  studentName: string;
  progressSubmissionId: string;
  onSubmit: (data: MentorFeedbackFormData) => void;
  onSave: (data: MentorFeedbackFormData) => void;
  loading?: boolean;
  initialData?: Partial<MentorFeedbackFormData>;
  existingFeedback?: MentorFeedback;
}

export default function MentorFeedbackForm({
  studentId,
  studentName,
  progressSubmissionId,
  onSubmit,
  onSave,
  loading = false,
  initialData = {},
  existingFeedback
}: MentorFeedbackFormProps) {
  const [formData, setFormData] = useState<MentorFeedbackFormData>({
    // Overall Assessment
    overallRating: initialData.overallRating || "",
    overallComments: initialData.overallComments || "",
    
    // Technical Skills
    technicalRating: initialData.technicalRating || "",
    technicalComments: initialData.technicalComments || "",
    specificSkills: initialData.specificSkills || [],
    
    // Project Progress
    projectRating: initialData.projectRating || "",
    projectComments: initialData.projectComments || "",
    milestones: initialData.milestones || [],
    
    // Soft Skills
    communication: initialData.communication || "",
    teamwork: initialData.teamwork || "",
    problemSolving: initialData.problemSolving || "",
    timeManagement: initialData.timeManagement || "",
    leadership: initialData.leadership || "",
    softSkillsComments: initialData.softSkillsComments || "",
    
    // Learning & Development
    initiative: initialData.initiative || "",
    adaptability: initialData.adaptability || "",
    curiosity: initialData.curiosity || "",
    selfReflection: initialData.selfReflection || "",
    learningComments: initialData.learningComments || "",
    areasOfGrowth: initialData.areasOfGrowth || "",
    strengths: initialData.strengths || "",
    
    // Mentorship Experience
    engagement: initialData.engagement || "",
    responsiveness: initialData.responsiveness || "",
    proactivity: initialData.proactivity || "",
    feedbackReceptiveness: initialData.feedbackReceptiveness || "",
    mentorshipComments: initialData.mentorshipComments || "",
    meetingFrequency: initialData.meetingFrequency || "",
    meetingQuality: initialData.meetingQuality || "",
    
    // Recommendations
    immediateActions: initialData.immediateActions || "",
    shortTermGoals: initialData.shortTermGoals || "",
    longTermGoals: initialData.longTermGoals || "",
    resources: initialData.resources || "",
    nextSteps: initialData.nextSteps || "",
    
    // Career Development
    careerReadiness: initialData.careerReadiness || "",
    industryKnowledge: initialData.industryKnowledge || "",
    networking: initialData.networking || "",
    professionalSkills: initialData.professionalSkills || "",
    careerComments: initialData.careerComments || "",
    careerAdvice: initialData.careerAdvice || "",
    industryInsights: initialData.industryInsights || "",
    
    // Challenges & Support
    technicalChallenges: initialData.technicalChallenges || "",
    personalChallenges: initialData.personalChallenges || "",
    academicChallenges: initialData.academicChallenges || "",
    supportProvided: initialData.supportProvided || "",
    additionalSupport: initialData.additionalSupport || "",
    
    // Future Planning
    readinessForNextPhase: initialData.readinessForNextPhase || "",
    recommendedTimeline: initialData.recommendedTimeline || "",
    prerequisites: initialData.prerequisites || "",
    potentialRisks: initialData.potentialRisks || "",
    mitigationStrategies: initialData.mitigationStrategies || "",
    
    // Attachments
    attachments: initialData.attachments || []
  });

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['overall', 'technical']));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: keyof MentorFeedbackFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleArrayChange = (field: keyof MentorFeedbackFormData, index: number, subField: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as any[]).map((item, i) => 
        i === index ? { ...item, [subField]: value } : item
      )
    }));
  };

  const addArrayItem = (field: keyof MentorFeedbackFormData, defaultItem: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...(prev[field] as any[]), defaultItem]
    }));
  };

  const removeArrayItem = (field: keyof MentorFeedbackFormData, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as any[]).filter((_, i) => i !== index)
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

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required fields validation
    if (!formData.overallRating) {
      newErrors.overallRating = "Overall rating is required";
    }
    if (!formData.overallComments.trim()) {
      newErrors.overallComments = "Overall comments are required";
    }
    if (!formData.technicalRating) {
      newErrors.technicalRating = "Technical skills rating is required";
    }
    if (!formData.projectRating) {
      newErrors.projectRating = "Project progress rating is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent, saveAsDraft: boolean = false) => {
    e.preventDefault();
    
    if (!saveAsDraft && !validateForm()) {
      return;
    }

    if (saveAsDraft) {
      onSave(formData);
    } else {
      onSubmit(formData);
    }
  };

  const renderRatingInput = (field: keyof MentorFeedbackFormData, label: string, icon: React.ReactNode) => {
    const rating = parseInt(formData[field] as string) || 0;
    return (
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
          {icon}
          {label}
        </label>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => handleInputChange(field, value.toString())}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                rating >= value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {value}
            </button>
          ))}
          <span className="ml-2 text-sm text-gray-500">
            {rating > 0 ? `${rating}/5` : 'Not rated'}
          </span>
        </div>
        {errors[field] && (
          <p className="text-sm text-red-600">{errors[field]}</p>
        )}
      </div>
    );
  };

  const renderArrayField = (
    field: keyof MentorFeedbackFormData, 
    title: string, 
    defaultItem: any,
    renderItem: (item: any, index: number) => React.ReactNode
  ) => {
    const items = formData[field] as any[];
    
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-gray-700">{title}</h4>
          <button
            type="button"
            onClick={() => addArrayItem(field, defaultItem)}
            className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
          >
            <Plus size={14} />
            Add
          </button>
        </div>
        
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-600">Item {index + 1}</span>
                <button
                  type="button"
                  onClick={() => removeArrayItem(field, index)}
                  className="p-1 text-red-500 hover:text-red-700 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
              {renderItem(item, index)}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const sections = [
    { id: 'overall', title: 'Overall Assessment', icon: Star },
    { id: 'technical', title: 'Technical Skills', icon: Target },
    { id: 'project', title: 'Project Progress', icon: BookOpen },
    { id: 'soft', title: 'Soft Skills', icon: Users },
    { id: 'learning', title: 'Learning & Development', icon: TrendingUp },
    { id: 'mentorship', title: 'Mentorship Experience', icon: MessageSquare },
    { id: 'career', title: 'Career Development', icon: Award },
    { id: 'challenges', title: 'Challenges & Support', icon: AlertCircle },
    { id: 'future', title: 'Future Planning', icon: Clock },
  ];

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'overall':
        return (
          <div className="space-y-6">
            {renderRatingInput('overallRating', 'Overall Performance Rating', <Star size={16} className="text-yellow-600" />)}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Overall Comments
              </label>
              <textarea
                value={formData.overallComments}
                onChange={(e) => handleInputChange('overallComments', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={4}
                placeholder="Provide your overall assessment of the student's performance..."
              />
              {errors.overallComments && (
                <p className="text-sm text-red-600 mt-1">{errors.overallComments}</p>
              )}
            </div>
          </div>
        );

      case 'technical':
        return (
          <div className="space-y-6">
            {renderRatingInput('technicalRating', 'Technical Skills Rating', <Target size={16} className="text-blue-600" />)}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Technical Skills Comments
              </label>
              <textarea
                value={formData.technicalComments}
                onChange={(e) => handleInputChange('technicalComments', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Comment on the student's technical abilities..."
              />
            </div>

            {renderArrayField(
              'specificSkills',
              'Specific Skills Assessment',
              { skill: '', level: 'beginner', notes: '' },
              (item, index) => (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Skill</label>
                    <input
                      type="text"
                      value={item.skill}
                      onChange={(e) => handleArrayChange('specificSkills', index, 'skill', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                      placeholder="e.g., React, Python, Machine Learning"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Level</label>
                    <select
                      value={item.level}
                      onChange={(e) => handleArrayChange('specificSkills', index, 'level', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                    <input
                      type="text"
                      value={item.notes}
                      onChange={(e) => handleArrayChange('specificSkills', index, 'notes', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                      placeholder="Additional notes"
                    />
                  </div>
                </div>
              )
            )}
          </div>
        );

      case 'project':
        return (
          <div className="space-y-6">
            {renderRatingInput('projectRating', 'Project Progress Rating', <BookOpen size={16} className="text-green-600" />)}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Progress Comments
              </label>
              <textarea
                value={formData.projectComments}
                onChange={(e) => handleInputChange('projectComments', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Comment on the student's project progress..."
              />
            </div>

            {renderArrayField(
              'milestones',
              'Project Milestones',
              { milestone: '', completed: false, quality: 'satisfactory', notes: '' },
              (item, index) => (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Milestone</label>
                    <input
                      type="text"
                      value={item.milestone}
                      onChange={(e) => handleArrayChange('milestones', index, 'milestone', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                      placeholder="e.g., Database Design, API Implementation"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={(e) => handleArrayChange('milestones', index, 'completed', e.target.checked)}
                        className="rounded border-gray-300"
                      />
                      <label className="text-xs font-medium text-gray-600">Completed</label>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Quality</label>
                      <select
                        value={item.quality}
                        onChange={(e) => handleArrayChange('milestones', index, 'quality', e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                      >
                        <option value="excellent">Excellent</option>
                        <option value="good">Good</option>
                        <option value="satisfactory">Satisfactory</option>
                        <option value="needs_improvement">Needs Improvement</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                    <input
                      type="text"
                      value={item.notes}
                      onChange={(e) => handleArrayChange('milestones', index, 'notes', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                      placeholder="Additional notes about this milestone"
                    />
                  </div>
                </div>
              )
            )}
          </div>
        );

      case 'soft':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderRatingInput('communication', 'Communication', <MessageSquare size={16} className="text-purple-600" />)}
              {renderRatingInput('teamwork', 'Teamwork', <Users size={16} className="text-blue-600" />)}
              {renderRatingInput('problemSolving', 'Problem Solving', <Target size={16} className="text-green-600" />)}
              {renderRatingInput('timeManagement', 'Time Management', <Clock size={16} className="text-orange-600" />)}
              {renderRatingInput('leadership', 'Leadership', <Award size={16} className="text-yellow-600" />)}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Soft Skills Comments
              </label>
              <textarea
                value={formData.softSkillsComments}
                onChange={(e) => handleInputChange('softSkillsComments', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Provide additional comments about the student's soft skills..."
              />
            </div>
          </div>
        );

      case 'learning':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderRatingInput('initiative', 'Initiative', <TrendingUp size={16} className="text-green-600" />)}
              {renderRatingInput('adaptability', 'Adaptability', <Target size={16} className="text-blue-600" />)}
              {renderRatingInput('curiosity', 'Curiosity', <BookOpen size={16} className="text-purple-600" />)}
              {renderRatingInput('selfReflection', 'Self-Reflection', <MessageSquare size={16} className="text-orange-600" />)}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Learning & Development Comments
              </label>
              <textarea
                value={formData.learningComments}
                onChange={(e) => handleInputChange('learningComments', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Comment on the student's learning progress and development..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Areas of Growth
                </label>
                <textarea
                  value={formData.areasOfGrowth}
                  onChange={(e) => handleInputChange('areasOfGrowth', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Identify areas where the student can improve..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Strengths
                </label>
                <textarea
                  value={formData.strengths}
                  onChange={(e) => handleInputChange('strengths', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Highlight the student's key strengths..."
                />
              </div>
            </div>
          </div>
        );

      case 'mentorship':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderRatingInput('engagement', 'Engagement', <MessageSquare size={16} className="text-blue-600" />)}
              {renderRatingInput('responsiveness', 'Responsiveness', <Clock size={16} className="text-green-600" />)}
              {renderRatingInput('proactivity', 'Proactivity', <TrendingUp size={16} className="text-purple-600" />)}
              {renderRatingInput('feedbackReceptiveness', 'Feedback Receptiveness', <CheckCircle size={16} className="text-orange-600" />)}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting Frequency
                </label>
                <select
                  value={formData.meetingFrequency}
                  onChange={(e) => handleInputChange('meetingFrequency', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select frequency</option>
                  <option value="weekly">Weekly</option>
                  <option value="bi-weekly">Bi-weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="as-needed">As Needed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Meeting Quality
                </label>
                <select
                  value={formData.meetingQuality}
                  onChange={(e) => handleInputChange('meetingQuality', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select quality</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="satisfactory">Satisfactory</option>
                  <option value="needs_improvement">Needs Improvement</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mentorship Experience Comments
              </label>
              <textarea
                value={formData.mentorshipComments}
                onChange={(e) => handleInputChange('mentorshipComments', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Comment on the mentorship experience and relationship..."
              />
            </div>
          </div>
        );

      case 'career':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderRatingInput('careerReadiness', 'Career Readiness', <Award size={16} className="text-yellow-600" />)}
              {renderRatingInput('industryKnowledge', 'Industry Knowledge', <BookOpen size={16} className="text-blue-600" />)}
              {renderRatingInput('networking', 'Networking', <Users size={16} className="text-green-600" />)}
              {renderRatingInput('professionalSkills', 'Professional Skills', <Target size={16} className="text-purple-600" />)}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Career Development Comments
              </label>
              <textarea
                value={formData.careerComments}
                onChange={(e) => handleInputChange('careerComments', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Comment on the student's career development..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Career Advice
                </label>
                <textarea
                  value={formData.careerAdvice}
                  onChange={(e) => handleInputChange('careerAdvice', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Provide career advice and guidance..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industry Insights
                </label>
                <textarea
                  value={formData.industryInsights}
                  onChange={(e) => handleInputChange('industryInsights', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Share industry insights and trends..."
                />
              </div>
            </div>
          </div>
        );

      case 'challenges':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Technical Challenges
                </label>
                <textarea
                  value={formData.technicalChallenges}
                  onChange={(e) => handleInputChange('technicalChallenges', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Technical challenges faced..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Personal Challenges
                </label>
                <textarea
                  value={formData.personalChallenges}
                  onChange={(e) => handleInputChange('personalChallenges', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Personal challenges faced..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Academic Challenges
                </label>
                <textarea
                  value={formData.academicChallenges}
                  onChange={(e) => handleInputChange('academicChallenges', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Academic challenges faced..."
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Support Provided
                </label>
                <textarea
                  value={formData.supportProvided}
                  onChange={(e) => handleInputChange('supportProvided', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Describe the support you provided..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Support Needed
                </label>
                <textarea
                  value={formData.additionalSupport}
                  onChange={(e) => handleInputChange('additionalSupport', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Additional support that might be needed..."
                />
              </div>
            </div>
          </div>
        );

      case 'future':
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Readiness for Next Phase
              </label>
              <select
                value={formData.readinessForNextPhase}
                onChange={(e) => handleInputChange('readinessForNextPhase', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select readiness level</option>
                <option value="ready">Ready</option>
                <option value="needs_improvement">Needs Improvement</option>
                <option value="not_ready">Not Ready</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recommended Timeline
              </label>
              <input
                type="text"
                value={formData.recommendedTimeline}
                onChange={(e) => handleInputChange('recommendedTimeline', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., 2-3 months, Next semester, etc."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Prerequisites
                </label>
                <textarea
                  value={formData.prerequisites}
                  onChange={(e) => handleInputChange('prerequisites', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="What needs to be completed before moving to the next phase..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Potential Risks
                </label>
                <textarea
                  value={formData.potentialRisks}
                  onChange={(e) => handleInputChange('potentialRisks', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Potential risks or challenges..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mitigation Strategies
              </label>
              <textarea
                value={formData.mitigationStrategies}
                onChange={(e) => handleInputChange('mitigationStrategies', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Strategies to mitigate identified risks..."
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg border p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mentor Feedback</h1>
            <p className="text-gray-600">Provide comprehensive feedback for {studentName}</p>
          </div>
          <div className="text-sm text-gray-500">
            <Clock size={16} className="inline mr-1" />
            {new Date().toLocaleDateString()}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex flex-wrap gap-2">
          {sections.map(({ id, title, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => toggleSection(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                expandedSections.has(id)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Icon size={16} />
              {title}
              {expandedSections.has(id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
        {/* Sections */}
        {sections.map(({ id, title, icon: Icon }) => (
          expandedSections.has(id) && (
            <div key={id} className="bg-white rounded-lg border p-6">
              <div className="flex items-center gap-3 mb-6">
                <Icon size={20} className="text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
              </div>
              {renderSection(id)}
            </div>
          )
        ))}

        {/* Recommendations Section */}
        {expandedSections.has('recommendations') && (
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center gap-3 mb-6">
              <Target size={20} className="text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">Recommendations</h3>
            </div>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Immediate Actions
                  </label>
                  <textarea
                    value={formData.immediateActions}
                    onChange={(e) => handleInputChange('immediateActions', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Actions to take immediately..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Short-term Goals
                  </label>
                  <textarea
                    value={formData.shortTermGoals}
                    onChange={(e) => handleInputChange('shortTermGoals', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Goals for the next 1-3 months..."
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Long-term Goals
                  </label>
                  <textarea
                    value={formData.longTermGoals}
                    onChange={(e) => handleInputChange('longTermGoals', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Goals for the next 6-12 months..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recommended Resources
                  </label>
                  <textarea
                    value={formData.resources}
                    onChange={(e) => handleInputChange('resources', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Books, courses, tools, etc..."
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Next Steps
                </label>
                <textarea
                  value={formData.nextSteps}
                  onChange={(e) => handleInputChange('nextSteps', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Specific next steps for the student..."
                />
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {Object.keys(errors).length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle size={20} className="text-red-600" />
              <h4 className="font-medium text-red-800">Please fix the following errors:</h4>
            </div>
            <ul className="text-sm text-red-700 space-y-1">
              {Object.entries(errors).map(([field, error]) => (
                <li key={field}>• {error}</li>
              ))}
            </ul>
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
                onClick={(e) => handleSubmit(e, true)}
                disabled={loading}
              >
                <Save size={16} />
                Save as Draft
              </Buttons>
              
              <Buttons
                type="submit"
                variant="contained"
                color="success"
                disabled={loading}
                loading={loading}
              >
                <Send size={16} />
                Submit Feedback
              </Buttons>
            </div>
            
            <div className="text-sm text-gray-500">
              {Object.keys(expandedSections).length} sections completed
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
