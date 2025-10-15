import React, { useState } from "react";
import { Save, Send, AlertCircle, CheckCircle, Plus, X, Upload, FileText, Calendar, Target, Users, BookOpen, Award, TrendingUp } from "lucide-react";
import FormField from "./FormField";
import FileUpload from "./FileUpload";
import { Buttons } from '../buttons/index';
import { ProgressSubmissionFormData } from '../../types/progressSubmission';
import styles from "../../styles/componentStyles/ApplicationForm.module.css";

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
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
              <FormField
                label="Courses Completed"
                name="coursesCompleted"
                type="text"
                placeholder="e.g., 8"
                value={formData.coursesCompleted}
                onChange={handleInputChange}
                required
              />
              <FormField
                label="Total Courses"
                name="totalCourses"
                type="text"
                placeholder="e.g., 12"
                value={formData.totalCourses}
                onChange={handleInputChange}
                required
              />
              <FormField
                label="Current GPA"
                name="gpa"
                type="text"
                placeholder="e.g., 3.8"
                value={formData.gpa}
                onChange={handleInputChange}
              />
              <FormField
                label="Current Semester"
                name="currentSemester"
                type="text"
                placeholder="e.g., Fall 2024"
                value={formData.currentSemester}
                onChange={handleInputChange}
              />
            </div>
            <FormField
              label="Academic Challenges"
              name="academicChallenges"
              type="textarea"
              placeholder="Describe any academic challenges you've faced and how you've addressed them..."
              value={formData.academicChallenges}
              onChange={handleInputChange}
            />
            <FormField
              label="Academic Goals"
              name="academicGoals"
              type="textarea"
              placeholder="What are your academic goals for the next period?"
              value={formData.academicGoals}
              onChange={handleInputChange}
            />
          </div>
        );

      case 'project':
        return (
          <div className="space-y-6">
            <FormField
              label="Project Title"
              name="projectTitle"
              type="text"
              placeholder="Enter your project title"
              value={formData.projectTitle}
              onChange={handleInputChange}
              required
            />
            <FormField
              label="Project Description"
              name="projectDescription"
              type="textarea"
              placeholder="Provide a detailed description of your project..."
              value={formData.projectDescription}
              onChange={handleInputChange}
              required
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                label="Milestones Completed"
                name="milestonesCompleted"
                type="text"
                placeholder="e.g., 3"
                value={formData.milestonesCompleted}
                onChange={handleInputChange}
                required
              />
              <FormField
                label="Total Milestones"
                name="totalMilestones"
                type="text"
                placeholder="e.g., 5"
                value={formData.totalMilestones}
                onChange={handleInputChange}
                required
              />
              <FormField
                label="Current Phase"
                name="currentPhase"
                type="select"
                value={formData.currentPhase}
                onChange={handleInputChange}
                required
                options={[
                  { value: "", label: "Select current phase" },
                  { value: "planning", label: "Planning" },
                  { value: "development", label: "Development" },
                  { value: "testing", label: "Testing" },
                  { value: "deployment", label: "Deployment" },
                  { value: "completion", label: "Completion" }
                ]}
              />
            </div>
            <FormField
              label="Project Challenges"
              name="challenges"
              type="textarea"
              placeholder="Describe any challenges you've encountered in your project..."
              value={formData.challenges}
              onChange={handleInputChange}
            />
            <FormField
              label="Next Steps"
              name="nextSteps"
              type="textarea"
              placeholder="What are your next steps for the project?"
              value={formData.nextSteps}
              onChange={handleInputChange}
            />
            <FormField
              label="Deliverables"
              name="deliverables"
              type="textarea"
              placeholder="List the deliverables you've completed or are working on..."
              value={formData.deliverables}
              onChange={handleInputChange}
            />
          </div>
        );

      case 'skills':
        return (
          <div className="space-y-6">
            <FormField
              label="Technical Skills"
              name="technicalSkills"
              type="textarea"
              placeholder="List the technical skills you've developed or improved..."
              value={formData.technicalSkills}
              onChange={handleInputChange}
              required
            />
            <FormField
              label="Soft Skills"
              name="softSkills"
              type="textarea"
              placeholder="List the soft skills you've developed or improved..."
              value={formData.softSkills}
              onChange={handleInputChange}
              required
            />
            <FormField
              label="New Skills Learned"
              name="newSkillsLearned"
              type="textarea"
              placeholder="Describe any new skills you've learned during this period..."
              value={formData.newSkillsLearned}
              onChange={handleInputChange}
            />
            <FormField
              label="Skills to Improve"
              name="skillsToImprove"
              type="textarea"
              placeholder="What skills would you like to improve in the next period?"
              value={formData.skillsToImprove}
              onChange={handleInputChange}
            />
            <FormField
              label="Certifications"
              name="certifications"
              type="textarea"
              placeholder="List any certifications you've obtained or are pursuing..."
              value={formData.certifications}
              onChange={handleInputChange}
            />
          </div>
        );

      case 'mentorship':
        return (
          <div className="space-y-6">
            <FormField
              label="Mentor Feedback"
              name="mentorFeedback"
              type="textarea"
              placeholder="Share feedback you've received from your mentor..."
              value={formData.mentorFeedback}
              onChange={handleInputChange}
            />
            <FormField
              label="Mentor Rating (1-5)"
              name="mentorRating"
              type="select"
              value={formData.mentorRating}
              onChange={handleInputChange}
              required
              options={[
                { value: "", label: "Select rating" },
                { value: "1", label: "1 - Poor" },
                { value: "2", label: "2 - Fair" },
                { value: "3", label: "3 - Good" },
                { value: "4", label: "4 - Very Good" },
                { value: "5", label: "5 - Excellent" }
              ]}
            />
            <FormField
              label="Collaboration with Peers"
              name="collaborationWithPeers"
              type="textarea"
              placeholder="Describe your collaboration experiences with peers..."
              value={formData.collaborationWithPeers}
              onChange={handleInputChange}
            />
            <FormField
              label="Leadership Opportunities"
              name="leadershipOpportunities"
              type="textarea"
              placeholder="Describe any leadership opportunities you've taken..."
              value={formData.leadershipOpportunities}
              onChange={handleInputChange}
            />
            <FormField
              label="Networking Events"
              name="networkingEvents"
              type="textarea"
              placeholder="List networking events you've attended or plan to attend..."
              value={formData.networkingEvents}
              onChange={handleInputChange}
            />
          </div>
        );

      case 'personal':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                label="Time Management (1-5)"
                name="timeManagement"
                type="select"
                value={formData.timeManagement}
                onChange={handleInputChange}
                options={[
                  { value: "", label: "Select rating" },
                  { value: "1", label: "1 - Poor" },
                  { value: "2", label: "2 - Fair" },
                  { value: "3", label: "3 - Good" },
                  { value: "4", label: "4 - Very Good" },
                  { value: "5", label: "5 - Excellent" }
                ]}
              />
              <FormField
                label="Work-Life Balance (1-5)"
                name="workLifeBalance"
                type="select"
                value={formData.workLifeBalance}
                onChange={handleInputChange}
                options={[
                  { value: "", label: "Select rating" },
                  { value: "1", label: "1 - Poor" },
                  { value: "2", label: "2 - Fair" },
                  { value: "3", label: "3 - Good" },
                  { value: "4", label: "4 - Very Good" },
                  { value: "5", label: "5 - Excellent" }
                ]}
              />
              <FormField
                label="Stress Level (1-5)"
                name="stressLevel"
                type="select"
                value={formData.stressLevel}
                onChange={handleInputChange}
                options={[
                  { value: "", label: "Select level" },
                  { value: "1", label: "1 - Very Low" },
                  { value: "2", label: "2 - Low" },
                  { value: "3", label: "3 - Moderate" },
                  { value: "4", label: "4 - High" },
                  { value: "5", label: "5 - Very High" }
                ]}
              />
            </div>
            <FormField
              label="Personal Goals"
              name="personalGoals"
              type="textarea"
              placeholder="What are your personal development goals?"
              value={formData.personalGoals}
              onChange={handleInputChange}
            />
            <FormField
              label="Personal Challenges"
              name="personalChallenges"
              type="textarea"
              placeholder="Describe any personal challenges you've faced..."
              value={formData.personalChallenges}
              onChange={handleInputChange}
            />
            <FormField
              label="Achievements"
              name="achievements"
              type="textarea"
              placeholder="List your personal achievements during this period..."
              value={formData.achievements}
              onChange={handleInputChange}
            />
          </div>
        );

      case 'future':
        return (
          <div className="space-y-6">
            <FormField
              label="Career Goals"
              name="careerGoals"
              type="textarea"
              placeholder="Describe your career goals and aspirations..."
              value={formData.careerGoals}
              onChange={handleInputChange}
              required
            />
            <FormField
              label="Internship Plans"
              name="internshipPlans"
              type="textarea"
              placeholder="Describe your internship plans and applications..."
              value={formData.internshipPlans}
              onChange={handleInputChange}
            />
            <FormField
              label="Further Education"
              name="furtherEducation"
              type="textarea"
              placeholder="Describe your plans for further education..."
              value={formData.furtherEducation}
              onChange={handleInputChange}
            />
            <FormField
              label="Skill Development Plan"
              name="skillDevelopmentPlan"
              type="textarea"
              placeholder="Outline your plan for skill development in the next period..."
              value={formData.skillDevelopmentPlan}
              onChange={handleInputChange}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Student Progress Submission</h2>
        <p className={styles.subtitle}>
          Submit your progress report for the current period
        </p>
      </div>

      {/* Section Navigation */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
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
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} className={styles.form}>
        {/* Current Section Content */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            {sections.find(s => s.id === activeSection)?.title}
          </h3>
          {renderSection(activeSection)}
        </div>

        {/* File Upload Section */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Attachments</h3>
          <FileUpload
            label="Supporting Documents"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            maxSize={10}
            multiple={true}
            onFilesChange={handleFilesChange}
            error={errors.attachments}
          />
          <p className="text-sm text-gray-600 mt-2">
            Upload any supporting documents, presentations, or evidence of your progress (PDF, DOC, DOCX, JPG, PNG)
          </p>
        </div>

        {/* Error Display */}
        {Object.keys(errors).length > 0 && (
          <div className={styles.errorSummary}>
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
        <div className={styles.actionButtons}>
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
