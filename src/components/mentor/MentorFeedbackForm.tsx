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
import { TextAreaInput, SelectInput, TextInput, RatingInput } from '../inputs';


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
            <Buttons variant="outlined" color="default" key={value}
              type="button"
              onClick={() => handleInputChange(field, value.toString())}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                rating >= value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {value}
            </Buttons>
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
          <Buttons variant="outlined" color="default" type="button"
            onClick={() => addArrayItem(field, defaultItem)}
            className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
          >
            <Plus size={14} />
            Add
          </Buttons>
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
            
            <TextAreaInput
              label="Overall Comments"
              name="overallComments"
              value={formData.overallComments}
              onChange={(value) => handleInputChange('overallComments', value)}
              rows={4}
              placeholder="Provide your overall assessment of the student's performance..."
              required
              error={errors.overallComments}
            />
          </div>
        );

      case 'technical':
        return (
          <div className="space-y-6">
            {renderRatingInput('technicalRating', 'Technical Skills Rating', <Target size={16} className="text-blue-600" />)}
            
            <TextAreaInput
              label="Technical Skills Comments"
              name="technicalComments"
              value={formData.technicalComments}
              onChange={(value) => handleInputChange('technicalComments', value)}
              rows={3}
              placeholder="Comment on the student's technical abilities..."
              error={errors.technicalComments}
            />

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
            
            <TextAreaInput
              label="Project Progress Comments"
              name="projectComments"
              value={formData.projectComments}
              onChange={(value) => handleInputChange('projectComments', value)}
              rows={3}
              placeholder="Comment on the student's project progress..."
              error={errors.projectComments}
            />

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
            
            <TextAreaInput
              label="Soft Skills Comments"
              name="softSkillsComments"
              value={formData.softSkillsComments}
              onChange={(value) => handleInputChange('softSkillsComments', value)}
              rows={3}
              placeholder="Provide additional comments about the student's soft skills..."
              error={errors.softSkillsComments}
            />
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
            
            <TextAreaInput
              label="Learning & Development Comments"
              name="learningComments"
              value={formData.learningComments}
              onChange={(value) => handleInputChange('learningComments', value)}
              rows={3}
              placeholder="Comment on the student's learning progress and development..."
              error={errors.learningComments}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextAreaInput
                label="Areas of Growth"
                name="areasOfGrowth"
                value={formData.areasOfGrowth}
                onChange={(value) => handleInputChange('areasOfGrowth', value)}
                rows={3}
                placeholder="Identify areas where the student can improve..."
                error={errors.areasOfGrowth}
              />
              <TextAreaInput
                label="Strengths"
                name="strengths"
                value={formData.strengths}
                onChange={(value) => handleInputChange('strengths', value)}
                rows={3}
                placeholder="Highlight the student's key strengths..."
                error={errors.strengths}
              />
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
              <SelectInput
                label="Meeting Frequency"
                name="meetingFrequency"
                value={formData.meetingFrequency}
                onChange={(value) => handleInputChange('meetingFrequency', value)}
                options={[
                  { value: "", label: "Select frequency" },
                  { value: "weekly", label: "Weekly" },
                  { value: "bi-weekly", label: "Bi-weekly" },
                  { value: "monthly", label: "Monthly" },
                  { value: "as-needed", label: "As Needed" }
                ]}
                error={errors.meetingFrequency}
              />
              <SelectInput
                label="Meeting Quality"
                name="meetingQuality"
                value={formData.meetingQuality}
                onChange={(value) => handleInputChange('meetingQuality', value)}
                options={[
                  { value: "", label: "Select quality" },
                  { value: "excellent", label: "Excellent" },
                  { value: "good", label: "Good" },
                  { value: "satisfactory", label: "Satisfactory" },
                  { value: "needs_improvement", label: "Needs Improvement" }
                ]}
                error={errors.meetingQuality}
              />
            </div>
            
            <TextAreaInput
              label="Mentorship Experience Comments"
              name="mentorshipComments"
              value={formData.mentorshipComments}
              onChange={(value) => handleInputChange('mentorshipComments', value)}
              rows={3}
              placeholder="Comment on the mentorship experience and relationship..."
              error={errors.mentorshipComments}
            />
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
            
            <TextAreaInput
              label="Career Development Comments"
              name="careerComments"
              value={formData.careerComments}
              onChange={(value) => handleInputChange('careerComments', value)}
              rows={3}
              placeholder="Comment on the student's career development..."
              error={errors.careerComments}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextAreaInput
                label="Career Advice"
                name="careerAdvice"
                value={formData.careerAdvice}
                onChange={(value) => handleInputChange('careerAdvice', value)}
                rows={3}
                placeholder="Provide career advice and guidance..."
                error={errors.careerAdvice}
              />
              <TextAreaInput
                label="Industry Insights"
                name="industryInsights"
                value={formData.industryInsights}
                onChange={(value) => handleInputChange('industryInsights', value)}
                rows={3}
                placeholder="Share industry insights and trends..."
                error={errors.industryInsights}
              />
            </div>
          </div>
        );

      case 'challenges':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <TextAreaInput
                label="Technical Challenges"
                name="technicalChallenges"
                value={formData.technicalChallenges}
                onChange={(value) => handleInputChange('technicalChallenges', value)}
                rows={3}
                placeholder="Technical challenges faced..."
                error={errors.technicalChallenges}
              />
              <TextAreaInput
                label="Personal Challenges"
                name="personalChallenges"
                value={formData.personalChallenges}
                onChange={(value) => handleInputChange('personalChallenges', value)}
                rows={3}
                placeholder="Personal challenges faced..."
                error={errors.personalChallenges}
              />
              <TextAreaInput
                label="Academic Challenges"
                name="academicChallenges"
                value={formData.academicChallenges}
                onChange={(value) => handleInputChange('academicChallenges', value)}
                rows={3}
                placeholder="Academic challenges faced..."
                error={errors.academicChallenges}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextAreaInput
                label="Support Provided"
                name="supportProvided"
                value={formData.supportProvided}
                onChange={(value) => handleInputChange('supportProvided', value)}
                rows={3}
                placeholder="Describe the support you provided..."
                error={errors.supportProvided}
              />
              <TextAreaInput
                label="Additional Support Needed"
                name="additionalSupport"
                value={formData.additionalSupport}
                onChange={(value) => handleInputChange('additionalSupport', value)}
                rows={3}
                placeholder="Additional support that might be needed..."
                error={errors.additionalSupport}
              />
            </div>
          </div>
        );

      case 'future':
        return (
          <div className="space-y-6">
            <SelectInput
              label="Readiness for Next Phase"
              name="readinessForNextPhase"
              value={formData.readinessForNextPhase}
              onChange={(value) => handleInputChange('readinessForNextPhase', value)}
              options={[
                { value: "", label: "Select readiness level" },
                { value: "ready", label: "Ready" },
                { value: "needs_improvement", label: "Needs Improvement" },
                { value: "not_ready", label: "Not Ready" }
              ]}
              error={errors.readinessForNextPhase}
            />

            <TextInput
              label="Recommended Timeline"
              name="recommendedTimeline"
              value={formData.recommendedTimeline}
              onChange={(value) => handleInputChange('recommendedTimeline', value)}
              placeholder="e.g., 2-3 months, Next semester, etc."
              error={errors.recommendedTimeline}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextAreaInput
                label="Prerequisites"
                name="prerequisites"
                value={formData.prerequisites}
                onChange={(value) => handleInputChange('prerequisites', value)}
                rows={3}
                placeholder="What needs to be completed before moving to the next phase..."
                error={errors.prerequisites}
              />
              <TextAreaInput
                label="Potential Risks"
                name="potentialRisks"
                value={formData.potentialRisks}
                onChange={(value) => handleInputChange('potentialRisks', value)}
                rows={3}
                placeholder="Potential risks or challenges..."
                error={errors.potentialRisks}
              />
            </div>

            <TextAreaInput
              label="Mitigation Strategies"
              name="mitigationStrategies"
              value={formData.mitigationStrategies}
              onChange={(value) => handleInputChange('mitigationStrategies', value)}
              rows={3}
              placeholder="Strategies to mitigate identified risks..."
              error={errors.mitigationStrategies}
            />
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
                <TextAreaInput
                  label="Immediate Actions"
                  name="immediateActions"
                  value={formData.immediateActions}
                  onChange={(value) => handleInputChange('immediateActions', value)}
                  rows={3}
                  placeholder="Actions to take immediately..."
                  error={errors.immediateActions}
                />
                <TextAreaInput
                  label="Short-term Goals"
                  name="shortTermGoals"
                  value={formData.shortTermGoals}
                  onChange={(value) => handleInputChange('shortTermGoals', value)}
                  rows={3}
                  placeholder="Goals for the next 1-3 months..."
                  error={errors.shortTermGoals}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TextAreaInput
                  label="Long-term Goals"
                  name="longTermGoals"
                  value={formData.longTermGoals}
                  onChange={(value) => handleInputChange('longTermGoals', value)}
                  rows={3}
                  placeholder="Goals for the next 6-12 months..."
                  error={errors.longTermGoals}
                />
                <TextAreaInput
                  label="Recommended Resources"
                  name="resources"
                  value={formData.resources}
                  onChange={(value) => handleInputChange('resources', value)}
                  rows={3}
                  placeholder="Books, courses, tools, etc..."
                  error={errors.resources}
                />
              </div>
              
              <TextAreaInput
                label="Next Steps"
                name="nextSteps"
                value={formData.nextSteps}
                onChange={(value) => handleInputChange('nextSteps', value)}
                rows={3}
                placeholder="Specific next steps for the student..."
                error={errors.nextSteps}
              />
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
