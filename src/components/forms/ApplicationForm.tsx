import React, { useState } from "react";
import { Save, Send, AlertCircle, CheckCircle } from "lucide-react";
import FormField from "./FormField";
import FileUpload from "./FileUpload";
import styles from "../../styles/componentStyles/ApplicationForm.module.css";

interface ApplicationFormData {
  projectTitle: string;
  projectDescription: string;
  objectives: string;
  methodology: string;
  expectedOutcomes: string;
  budget: string;
  timeline: string;
  teamMembers: string;
  supervisor: string;
  department: string;
  proposalFiles: File[];
  supportingDocuments: File[];
}

interface ApplicationFormProps {
  onSubmit: (data: ApplicationFormData) => void;
  loading?: boolean;
  initialData?: Partial<ApplicationFormData>;
}

export default function ApplicationForm({ 
  onSubmit, 
  loading = false, 
  initialData = {} 
}: ApplicationFormProps) {
  const [formData, setFormData] = useState<ApplicationFormData>({
    projectTitle: initialData.projectTitle || "",
    projectDescription: initialData.projectDescription || "",
    objectives: initialData.objectives || "",
    methodology: initialData.methodology || "",
    expectedOutcomes: initialData.expectedOutcomes || "",
    budget: initialData.budget || "",
    timeline: initialData.timeline || "",
    teamMembers: initialData.teamMembers || "",
    supervisor: initialData.supervisor || "",
    department: initialData.department || "",
    proposalFiles: initialData.proposalFiles || [],
    supportingDocuments: initialData.supportingDocuments || [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDraft, setIsDraft] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleFilesChange = (files: File[], field: 'proposalFiles' | 'supportingDocuments') => {
    setFormData(prev => ({ ...prev, [field]: files }));
    
    // Clear error when files are uploaded
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required fields validation
    if (!formData.projectTitle.trim()) {
      newErrors.projectTitle = "Project title is required";
    }
    if (!formData.projectDescription.trim()) {
      newErrors.projectDescription = "Project description is required";
    }
    if (!formData.objectives.trim()) {
      newErrors.objectives = "Project objectives are required";
    }
    if (!formData.methodology.trim()) {
      newErrors.methodology = "Methodology is required";
    }
    if (!formData.expectedOutcomes.trim()) {
      newErrors.expectedOutcomes = "Expected outcomes are required";
    }
    if (!formData.budget.trim()) {
      newErrors.budget = "Budget information is required";
    }
    if (!formData.timeline.trim()) {
      newErrors.timeline = "Project timeline is required";
    }
    if (!formData.supervisor.trim()) {
      newErrors.supervisor = "Supervisor information is required";
    }
    if (!formData.department.trim()) {
      newErrors.department = "Department is required";
    }
    if (formData.proposalFiles.length === 0) {
      newErrors.proposalFiles = "At least one proposal file is required";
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
      isDraft: saveAsDraft
    } as any);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Project Application Form</h2>
        <p className={styles.subtitle}>
          Submit your project proposal for review and approval
        </p>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} className={styles.form}>
        {/* Project Information Section */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Project Information</h3>
          <div className={styles.formGrid}>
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
              label="Department"
              name="department"
              type="text"
              placeholder="Enter your department"
              value={formData.department}
              onChange={handleInputChange}
              required
            />
          </div>
          
          <FormField
            label="Project Description"
            name="projectDescription"
            type="textarea"
            placeholder="Provide a detailed description of your project..."
            value={formData.projectDescription}
            onChange={handleInputChange}
            required
          />
        </div>

        {/* Project Details Section */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Project Details</h3>
          
          <FormField
            label="Objectives"
            name="objectives"
            type="textarea"
            placeholder="What are the main objectives of this project?"
            value={formData.objectives}
            onChange={handleInputChange}
            required
          />

          <FormField
            label="Methodology"
            name="methodology"
            type="textarea"
            placeholder="Describe the methodology and approach you will use..."
            value={formData.methodology}
            onChange={handleInputChange}
            required
          />

          <FormField
            label="Expected Outcomes"
            name="expectedOutcomes"
            type="textarea"
            placeholder="What outcomes do you expect from this project?"
            value={formData.expectedOutcomes}
            onChange={handleInputChange}
            required
          />
        </div>

        {/* Project Planning Section */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Project Planning</h3>
          <div className={styles.formGrid}>
            <FormField
              label="Budget"
              name="budget"
              type="text"
              placeholder="Estimated budget (e.g., $5,000)"
              value={formData.budget}
              onChange={handleInputChange}
              required
            />
            <FormField
              label="Timeline"
              name="timeline"
              type="text"
              placeholder="Project duration (e.g., 6 months)"
              value={formData.timeline}
              onChange={handleInputChange}
              required
            />
          </div>

          <FormField
            label="Team Members"
            name="teamMembers"
            type="textarea"
            placeholder="List team members and their roles..."
            value={formData.teamMembers}
            onChange={handleInputChange}
          />

          <FormField
            label="Supervisor"
            name="supervisor"
            type="text"
            placeholder="Supervisor name and contact information"
            value={formData.supervisor}
            onChange={handleInputChange}
            required
          />
        </div>

        {/* Document Upload Section */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Document Upload</h3>
          
          <FileUpload
            label="Proposal Document"
            accept=".pdf,.doc,.docx"
            maxSize={10}
            multiple={true}
            onFilesChange={(files) => handleFilesChange(files, 'proposalFiles')}
            error={errors.proposalFiles}
            required
          />

          <FileUpload
            label="Supporting Documents"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
            maxSize={10}
            multiple={true}
            onFilesChange={(files) => handleFilesChange(files, 'supportingDocuments')}
            error={errors.supportingDocuments}
          />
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
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            className={styles.draftButton}
            disabled={loading}
          >
            <Save size={16} />
            Save as Draft
          </button>
          
          <button
            type="submit"
            className={styles.submitButton}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className={styles.spinner} />
                Submitting...
              </>
            ) : (
              <>
                <Send size={16} />
                Submit Application
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
