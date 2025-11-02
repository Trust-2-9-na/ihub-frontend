import React, { useState } from "react";
import { Save, Send, AlertCircle, CheckCircle, Plus, X, Upload, FileText, Calendar, Target, Users, BookOpen, Award, TrendingUp } from "lucide-react";
import { TextInput, TextAreaInput, SelectInput, NumberInput, FileUploadInput } from '../inputs';
import { Buttons } from '../buttons/index';
import { ProgressSubmissionFormData } from '../../types/progressSubmission';


interface StudentProgressSubmissionFormProps {
  onSubmit: (data: ProgressSubmissionFormData) => void;
  loading?: boolean;
  initialData?: Partial<ProgressSubmissionFormData>;
  cohortId?: string;
  studentId?: string;
}

export default function StudentProgressSubmissionForm({ 
  onSubmit, 
  loading = false, 
  initialData = {},
  cohortId,
  studentId
}: StudentProgressSubmissionFormProps) {
  const [formData, setFormData] = useState<ProgressSubmissionFormData>({
    // Academic Progress
    coursesCompleted: initialData.coursesCompleted || "",
    totalCourses: initialData.totalCourses || "",
    gpa: initialData.gpa || "",
    currentSemester: initialData.currentSemester || "",
    academicChallenges: initialData.academicChallenges || "",
    academicGoals: initialData.academicGoals || "",
    
    // Project Progress
    projectTitle: initialData.projectTitle || "",
    projectDescription: initialData.projectDescription || "",
    milestonesCompleted: initialData.milestonesCompleted || "",
    totalMilestones: initialData.totalMilestones || "",
    currentPhase: initialData.currentPhase || "",
    challenges: initialData.challenges || "",
    nextSteps: initialData.nextSteps || "",
    deliverables: initialData.deliverables || "",
    
    // Skills Development
    technicalSkills: initialData.technicalSkills || "",
    softSkills: initialData.softSkills || "",
    newSkillsLearned: initialData.newSkillsLearned || "",
    skillsToImprove: initialData.skillsToImprove || "",
    certifications: initialData.certifications || "",
    
    // Mentorship & Collaboration
    mentorFeedback: initialData.mentorFeedback || "",
    mentorRating: initialData.mentorRating || "",
    collaborationWithPeers: initialData.collaborationWithPeers || "",
    leadershipOpportunities: initialData.leadershipOpportunities || "",
    networkingEvents: initialData.networkingEvents || "",
    
    // Personal Development
    timeManagement: initialData.timeManagement || "",
    workLifeBalance: initialData.workLifeBalance || "",
    stressLevel: initialData.stressLevel || "",
    personalGoals: initialData.personalGoals || "",
    personalChallenges: initialData.personalChallenges || "",
    achievements: initialData.achievements || "",
    
    // Future Planning
    careerGoals: initialData.careerGoals || "",
    internshipPlans: initialData.internshipPlans || "",
    furtherEducation: initialData.furtherEducation || "",
    skillDevelopmentPlan: initialData.skillDevelopmentPlan || "",
    
    // Files
    attachments: initialData.attachments || [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDraft, setIsDraft] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('academic');

  const handleInputChange = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleFilesChange = (files: File[]) => {
    setFormData(prev => ({ ...prev, attachments: files }));
    
    // Clear error when files are uploaded
    if (errors.attachments) {
      setErrors(prev => ({ ...prev, attachments: "" }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required fields validation
    if (!formData.coursesCompleted.trim()) {
      newErrors.coursesCompleted = "Number of courses completed is required";
    }
    if (!formData.totalCourses.trim()) {
      newErrors.totalCourses = "Total number of courses is required";
    }
    if (!formData.projectTitle.trim()) {
      newErrors.projectTitle = "Project title is required";
    }
    if (!formData.projectDescription.trim()) {
      newErrors.projectDescription = "Project description is required";
    }
    if (!formData.milestonesCompleted.trim()) {
      newErrors.milestonesCompleted = "Number of milestones completed is required";
    }
    if (!formData.totalMilestones.trim()) {
      newErrors.totalMilestones = "Total number of milestones is required";
    }
    if (!formData.currentPhase.trim()) {
      newErrors.currentPhase = "Current project phase is required";
    }
    if (!formData.technicalSkills.trim()) {
      newErrors.technicalSkills = "Technical skills are required";
    }
    if (!formData.softSkills.trim()) {
      newErrors.softSkills = "Soft skills are required";
    }
    if (!formData.mentorRating.trim()) {
      newErrors.mentorRating = "Mentor rating is required";
    }
    if (!formData.careerGoals.trim()) {
      newErrors.careerGoals = "Career goals are required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent, saveAsDraft: boolean = false) => {
    e.preventDefault();
    setIsDraft(saveAsDraft);
    
    if (!saveAsDraft && !validateForm()) {
      return;
    }

    onSubmit({
      ...formData,
    } as any);
  };

  const sections = [
    { id: 'academic', title: 'Academic Progress', icon: BookOpen },
    { id: 'project', title: 'Project Progress', icon: Target },
    { id: 'skills', title: 'Skills Development', icon: Award },
    { id: 'mentorship', title: 'Mentorship & Collaboration', icon: Users },
    { id: 'personal', title: 'Personal Development', icon: TrendingUp },
    { id: 'future', title: 'Future Planning', icon: Calendar },
  ];

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'academic':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <NumberInput
                label="Courses Completed"
                name="coursesCompleted"
                placeholder="e.g., 8"
                value={parseInt(formData.coursesCompleted) || 0}
                onChange={(value) => handleInputChange('coursesCompleted', value.toString())}
                min={0}
                showControls
                required
                error={errors.coursesCompleted}
              />
              <NumberInput
                label="Total Courses"
                name="totalCourses"
                placeholder="e.g., 12"
                value={parseInt(formData.totalCourses) || 0}
                onChange={(value) => handleInputChange('totalCourses', value.toString())}
                min={0}
                showControls
                required
                error={errors.totalCourses}
              />
              <NumberInput
                label="Current GPA"
                name="gpa"
                placeholder="e.g., 3.8"
                value={parseFloat(formData.gpa) || 0}
                onChange={(value) => handleInputChange('gpa', value.toString())}
                min={0}
                max={4}
                step={0.1}
                showControls
                error={errors.gpa}
              />
              <TextInput
                label="Current Semester"
                name="currentSemester"
                placeholder="e.g., Fall 2024"
                value={formData.currentSemester}
                onChange={(value) => handleInputChange('currentSemester', value)}
                error={errors.currentSemester}
              />
            </div>
            <TextAreaInput
              label="Academic Challenges"
              name="academicChallenges"
              placeholder="Describe any academic challenges you've faced and how you've addressed them..."
              value={formData.academicChallenges}
              onChange={(value) => handleInputChange('academicChallenges', value)}
              rows={3}
              error={errors.academicChallenges}
            />
            <TextAreaInput
              label="Academic Goals"
              name="academicGoals"
              placeholder="What are your academic goals for the next period?"
              value={formData.academicGoals}
              onChange={(value) => handleInputChange('academicGoals', value)}
              rows={3}
              error={errors.academicGoals}
            />
          </div>
        );

      case 'project':
        return (
          <div className="space-y-6">
            <TextInput
              label="Project Title"
              name="projectTitle"
              placeholder="Enter your project title"
              value={formData.projectTitle}
              onChange={(value) => handleInputChange('projectTitle', value)}
              required
              error={errors.projectTitle}
            />
            <TextAreaInput
              label="Project Description"
              name="projectDescription"
              placeholder="Provide a detailed description of your project..."
              value={formData.projectDescription}
              onChange={(value) => handleInputChange('projectDescription', value)}
              required
              rows={4}
              error={errors.projectDescription}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <NumberInput
                label="Milestones Completed"
                name="milestonesCompleted"
                placeholder="e.g., 3"
                value={parseInt(formData.milestonesCompleted) || 0}
                onChange={(value) => handleInputChange('milestonesCompleted', value.toString())}
                min={0}
                showControls
                required
                error={errors.milestonesCompleted}
              />
              <NumberInput
                label="Total Milestones"
                name="totalMilestones"
                placeholder="e.g., 5"
                value={parseInt(formData.totalMilestones) || 0}
                onChange={(value) => handleInputChange('totalMilestones', value.toString())}
                min={0}
                showControls
                required
                error={errors.totalMilestones}
              />
              <SelectInput
                label="Current Phase"
                name="currentPhase"
                value={formData.currentPhase}
                onChange={(value) => handleInputChange('currentPhase', value)}
                required
                options={[
                  { value: "", label: "Select current phase" },
                  { value: "planning", label: "Planning" },
                  { value: "development", label: "Development" },
                  { value: "testing", label: "Testing" },
                  { value: "deployment", label: "Deployment" },
                  { value: "completion", label: "Completion" }
                ]}
                error={errors.currentPhase}
              />
            </div>
            <TextAreaInput
              label="Project Challenges"
              name="challenges"
              placeholder="Describe any challenges you've encountered in your project..."
              value={formData.challenges}
              onChange={(value) => handleInputChange('challenges', value)}
              rows={3}
              error={errors.challenges}
            />
            <TextAreaInput
              label="Next Steps"
              name="nextSteps"
              placeholder="What are your next steps for the project?"
              value={formData.nextSteps}
              onChange={(value) => handleInputChange('nextSteps', value)}
              rows={3}
              error={errors.nextSteps}
            />
            <TextAreaInput
              label="Deliverables"
              name="deliverables"
              placeholder="List the deliverables you've completed or are working on..."
              value={formData.deliverables}
              onChange={(value) => handleInputChange('deliverables', value)}
              rows={3}
              error={errors.deliverables}
            />
          </div>
        );

      case 'skills':
        return (
          <div className="space-y-6">
            <TextAreaInput
              label="Technical Skills"
              name="technicalSkills"
              placeholder="List the technical skills you've developed or improved..."
              value={formData.technicalSkills}
              onChange={(value) => handleInputChange('technicalSkills', value)}
              required
              rows={3}
              error={errors.technicalSkills}
            />
            <TextAreaInput
              label="Soft Skills"
              name="softSkills"
              placeholder="List the soft skills you've developed or improved..."
              value={formData.softSkills}
              onChange={(value) => handleInputChange('softSkills', value)}
              required
              rows={3}
              error={errors.softSkills}
            />
            <TextAreaInput
              label="New Skills Learned"
              name="newSkillsLearned"
              placeholder="Describe any new skills you've learned during this period..."
              value={formData.newSkillsLearned}
              onChange={(value) => handleInputChange('newSkillsLearned', value)}
              rows={3}
              error={errors.newSkillsLearned}
            />
            <TextAreaInput
              label="Skills to Improve"
              name="skillsToImprove"
              placeholder="What skills would you like to improve in the next period?"
              value={formData.skillsToImprove}
              onChange={(value) => handleInputChange('skillsToImprove', value)}
              rows={3}
              error={errors.skillsToImprove}
            />
            <TextAreaInput
              label="Certifications"
              name="certifications"
              placeholder="List any certifications you've obtained or are pursuing..."
              value={formData.certifications}
              onChange={(value) => handleInputChange('certifications', value)}
              rows={3}
              error={errors.certifications}
            />
          </div>
        );

      case 'mentorship':
        return (
          <div className="space-y-6">
            <TextAreaInput
              label="Mentor Feedback"
              name="mentorFeedback"
              placeholder="Share feedback you've received from your mentor..."
              value={formData.mentorFeedback}
              onChange={(value) => handleInputChange('mentorFeedback', value)}
              rows={3}
              error={errors.mentorFeedback}
            />
            <SelectInput
              label="Mentor Rating (1-5)"
              name="mentorRating"
              value={formData.mentorRating}
              onChange={(value) => handleInputChange('mentorRating', value)}
              required
              options={[
                { value: "", label: "Select rating" },
                { value: "1", label: "1 - Poor" },
                { value: "2", label: "2 - Fair" },
                { value: "3", label: "3 - Good" },
                { value: "4", label: "4 - Very Good" },
                { value: "5", label: "5 - Excellent" }
              ]}
              error={errors.mentorRating}
            />
            <TextAreaInput
              label="Collaboration with Peers"
              name="collaborationWithPeers"
              placeholder="Describe your collaboration experiences with peers..."
              value={formData.collaborationWithPeers}
              onChange={(value) => handleInputChange('collaborationWithPeers', value)}
              rows={3}
              error={errors.collaborationWithPeers}
            />
            <TextAreaInput
              label="Leadership Opportunities"
              name="leadershipOpportunities"
              placeholder="Describe any leadership opportunities you've taken..."
              value={formData.leadershipOpportunities}
              onChange={(value) => handleInputChange('leadershipOpportunities', value)}
              rows={3}
              error={errors.leadershipOpportunities}
            />
            <TextAreaInput
              label="Networking Events"
              name="networkingEvents"
              placeholder="List networking events you've attended or plan to attend..."
              value={formData.networkingEvents}
              onChange={(value) => handleInputChange('networkingEvents', value)}
              rows={3}
              error={errors.networkingEvents}
            />
          </div>
        );

      case 'personal':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SelectInput
                label="Time Management (1-5)"
                name="timeManagement"
                value={formData.timeManagement}
                onChange={(value) => handleInputChange('timeManagement', value)}
                options={[
                  { value: "", label: "Select rating" },
                  { value: "1", label: "1 - Poor" },
                  { value: "2", label: "2 - Fair" },
                  { value: "3", label: "3 - Good" },
                  { value: "4", label: "4 - Very Good" },
                  { value: "5", label: "5 - Excellent" }
                ]}
                error={errors.timeManagement}
              />
              <SelectInput
                label="Work-Life Balance (1-5)"
                name="workLifeBalance"
                value={formData.workLifeBalance}
                onChange={(value) => handleInputChange('workLifeBalance', value)}
                options={[
                  { value: "", label: "Select rating" },
                  { value: "1", label: "1 - Poor" },
                  { value: "2", label: "2 - Fair" },
                  { value: "3", label: "3 - Good" },
                  { value: "4", label: "4 - Very Good" },
                  { value: "5", label: "5 - Excellent" }
                ]}
                error={errors.workLifeBalance}
              />
              <SelectInput
                label="Stress Level (1-5)"
                name="stressLevel"
                value={formData.stressLevel}
                onChange={(value) => handleInputChange('stressLevel', value)}
                options={[
                  { value: "", label: "Select level" },
                  { value: "1", label: "1 - Very Low" },
                  { value: "2", label: "2 - Low" },
                  { value: "3", label: "3 - Moderate" },
                  { value: "4", label: "4 - High" },
                  { value: "5", label: "5 - Very High" }
                ]}
                error={errors.stressLevel}
              />
            </div>
            <TextAreaInput
              label="Personal Goals"
              name="personalGoals"
              placeholder="What are your personal development goals?"
              value={formData.personalGoals}
              onChange={(value) => handleInputChange('personalGoals', value)}
              rows={3}
              error={errors.personalGoals}
            />
            <TextAreaInput
              label="Personal Challenges"
              name="personalChallenges"
              placeholder="Describe any personal challenges you've faced..."
              value={formData.personalChallenges}
              onChange={(value) => handleInputChange('personalChallenges', value)}
              rows={3}
              error={errors.personalChallenges}
            />
            <TextAreaInput
              label="Achievements"
              name="achievements"
              placeholder="List your personal achievements during this period..."
              value={formData.achievements}
              onChange={(value) => handleInputChange('achievements', value)}
              rows={3}
              error={errors.achievements}
            />
          </div>
        );

      case 'future':
        return (
          <div className="space-y-6">
            <TextAreaInput
              label="Career Goals"
              name="careerGoals"
              placeholder="Describe your career goals and aspirations..."
              value={formData.careerGoals}
              onChange={(value) => handleInputChange('careerGoals', value)}
              required
              rows={4}
              error={errors.careerGoals}
            />
            <TextAreaInput
              label="Internship Plans"
              name="internshipPlans"
              placeholder="Describe your internship plans and applications..."
              value={formData.internshipPlans}
              onChange={(value) => handleInputChange('internshipPlans', value)}
              rows={3}
              error={errors.internshipPlans}
            />
            <TextAreaInput
              label="Further Education"
              name="furtherEducation"
              placeholder="Describe your plans for further education..."
              value={formData.furtherEducation}
              onChange={(value) => handleInputChange('furtherEducation', value)}
              rows={3}
              error={errors.furtherEducation}
            />
            <TextAreaInput
              label="Skill Development Plan"
              name="skillDevelopmentPlan"
              placeholder="Outline your plan for skill development in the next period..."
              value={formData.skillDevelopmentPlan}
              onChange={(value) => handleInputChange('skillDevelopmentPlan', value)}
              rows={3}
              error={errors.skillDevelopmentPlan}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="">
      <div className="">
        <h2 className="">Student Progress Submission</h2>
        <p className="">
          Submit your progress report for the current period
        </p>
      </div>

      {/* Section Navigation */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <Buttons variant="outlined" color="default" key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === section.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon size={16} />
                {section.title}
              </Buttons>
            );
          })}
        </div>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} className="">
        {/* Current Section Content */}
        <div className="">
          <h3 className="">
            {sections.find(s => s.id === activeSection)?.title}
          </h3>
          {renderSection(activeSection)}
        </div>

        {/* File Upload Section */}
        <div className="">
          <h3 className="">Attachments</h3>
          <FileUploadInput
            label="Supporting Documents"
            name="attachments"
            value={formData.attachments}
            onChange={handleFilesChange}
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            maxSize={10}
            multiple={true}
            showPreview
            error={errors.attachments}
            helperText="Upload any supporting documents, presentations, or evidence of your progress (PDF, DOC, DOCX, JPG, PNG)"
          />
        </div>

        {/* Error Display */}
        {Object.keys(errors).length > 0 && (
          <div className="">
            <AlertCircle size={20} />
            <div>
              <h4>Please fix the following errors:</h4>
              <ul>
                {Object.entries(errors).map(([field, error]) => (
                  <li key={field}>{error}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="">
          <Buttons
            type="button"
            variant="outlined"
            color="default"
            onClick={() => {
              const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
              handleSubmit(fakeEvent, true);
            }}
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
            Submit Progress Report
          </Buttons>
        </div>
      </form>
    </div>
  );
}
