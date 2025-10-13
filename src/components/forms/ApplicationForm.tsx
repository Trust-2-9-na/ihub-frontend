import React, { useState } from "react";
import { Save, Send, AlertCircle, CheckCircle } from "lucide-react";
import FormField from "./FormField";
import FileUpload from "./FileUpload";
import { Buttons } from '../buttons/index';
import styles from "../../styles/componentStyles/ApplicationForm.module.css";

interface ApplicationFormData {
  projectTitle: string;
  department: string;
  subfield: string;
  category: string;
  proposalFiles: File[];
  isDraft?: boolean;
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
    department: initialData.department || "",
    subfield: initialData.subfield || "",
    category: initialData.category || "",
    proposalFiles: initialData.proposalFiles || [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDraft, setIsDraft] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleFilesChange = (files: File[], field: 'proposalFiles') => {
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
    if (!formData.department.trim()) {
      newErrors.department = "Department is required";
    }
    if (!formData.subfield.trim()) {
      newErrors.subfield = "Subfield is required";
    }
    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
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
        <h2 className={styles.title}>Proposal Application Form</h2>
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
              label="Subfield"
              name="subfield"
              type="text"
              placeholder="Enter the subfield of your project"
              value={formData.subfield}
              onChange={handleInputChange}
              required
            />

            <FormField
              label="Category"
              name="category"
              type="select"
              placeholder="Select project category"
              value={formData.category}
              onChange={handleInputChange}
              required
              options={[
                { value: "", label: "Select a category" },
                { value: "research", label: "Research" },
                { value: "development", label: "Development" },
                { value: "innovation", label: "Innovation" },
                { value: "entrepreneurship", label: "Entrepreneurship" },
                { value: "social-impact", label: "Social Impact" },
                { value: "technology", label: "Technology" },
                { value: "other", label: "Other" }
              ]}
            />
          </div>
          
          <FormField
            label="Abstract"
            name="abstract"
            type="textarea"
            placeholder="Enter your abstract"
            value={formData.abstract}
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
            Submit Application
          </Buttons>
        </div>
      </form>
    </div>
  );
}
