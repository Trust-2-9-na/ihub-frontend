import React, { useState } from "react";
import { Save, Send, AlertCircle, CheckCircle } from "lucide-react";
import { TextInput, TextAreaInput, SelectInput, FileUploadInput } from '../inputs';
import { Buttons } from '../buttons/index';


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
  const [abstract, setAbstract] = useState(initialData.abstract || "");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDraft, setIsDraft] = useState(false);

  const handleInputChange = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleFilesChange = (files: File[]) => {
    setFormData(prev => ({ ...prev, proposalFiles: files }));
    
    // Clear error when files are uploaded
    if (errors.proposalFiles) {
      setErrors(prev => ({ ...prev, proposalFiles: "" }));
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
    if (!abstract.trim()) {
      newErrors.abstract = "Abstract is required";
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
      abstract,
      isDraft: saveAsDraft
    } as any);
  };

  return (
    <div className="">
      <div className="">
        <h2 className="">Proposal Application Form</h2>
        <p className="">
          Submit your project proposal for review and approval
        </p>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)} className="">
        {/* Project Information Section */}
        <div className="">
          <h3 className="">Project Information</h3>
          <div className="">
            <TextInput
              label="Project Title"
              name="projectTitle"
              placeholder="Enter your project title"
              value={formData.projectTitle}
              onChange={(value) => handleInputChange('projectTitle', value)}
              required
              error={errors.projectTitle}
            />
          
            <TextInput
              label="Subfield"
              name="subfield"
              placeholder="Enter the subfield of your project"
              value={formData.subfield}
              onChange={(value) => handleInputChange('subfield', value)}
              required
              error={errors.subfield}
            />

            <SelectInput
              label="Category"
              name="category"
              placeholder="Select project category"
              value={formData.category}
              onChange={(value) => handleInputChange('category', value)}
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
              error={errors.category}
            />
          </div>
          
          <TextAreaInput
            label="Abstract"
            name="abstract"
            placeholder="Enter your abstract"
            value={abstract}
            onChange={setAbstract}
            required
            error={errors.abstract}
            rows={4}
          />
        </div>
        


        {/* Document Upload Section */}
        <div className="">
          <h3 className="">Document Upload</h3>
          
          <FileUploadInput
            label="Proposal Document"
            name="proposalFiles"
            value={formData.proposalFiles}
            onChange={handleFilesChange}
            accept=".pdf,.doc,.docx"
            maxSize={10}
            multiple={true}
            showPreview
            error={errors.proposalFiles}
            helperText="Accepted formats: PDF, DOC, DOCX. Maximum file size: 10MB"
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
            Submit Application
          </Buttons>
        </div>
      </form>
    </div>
  );
}
