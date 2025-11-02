import React, { useMemo, useState } from "react";
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { CheckCircle, AlertCircle, FileText, Clock, FileEdit } from "lucide-react";
import { useRouter } from "next/router";
import { studentProposalApi } from "../../../../../lib/api/proposals";
import { CreateProposalSubmissionRequest } from "../../../../../types/proposal";

import { Buttons } from '../../../../../components/buttons';
import { TextInput, TextAreaInput, SelectInput, FileUploadInput } from '../../../../../components/inputs';
import { Card } from '../../../../../components/ui';

interface ApplicationData {
  projectTitle: string;
  department: string;
  subfield: string;
  category: string;
  proposalFiles: File[];
  isDraft?: boolean;
}

export default function StudentApplication() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error' | 'draft'>('idle');
  const [message, setMessage] = useState("");

  const [projectTitle, setProjectTitle] = useState("");
  const [subfield, setSubfield] = useState("");
  const [category, setCategory] = useState("");
  const [abstract, setAbstract] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const windowIdParam = useMemo(() => {
    const q = router.query?.windowId;
    return Array.isArray(q) ? q[0] : q;
  }, [router.query]);
  const windowIdNumber = useMemo(() => {
    const parsed = Number(windowIdParam);
    return Number.isFinite(parsed) ? parsed : null;
  }, [windowIdParam]);

  const handleSubmit = async (shouldSubmit: boolean) => {
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setMessage("");

    try {
      // Validate required fields
      if (!projectTitle || projectTitle.trim() === '') {
        setSubmitStatus('error');
        setMessage('Project title is required.');
        setIsSubmitting(false);
        return;
      }

      if (!abstract || abstract.trim() === '') {
        setSubmitStatus('error');
        setMessage('Abstract is required.');
        setIsSubmitting(false);
        return;
      }

      if (!category || category.trim() === '') {
        setSubmitStatus('error');
        setMessage('Category is required.');
        setIsSubmitting(false);
        return;
      }

      if (windowIdNumber === null) {
        setSubmitStatus('error');
        setMessage('Invalid or missing window id.');
        setIsSubmitting(false);
        return;
      }

      // Get the file if selected
      const file = selectedFiles.length > 0 ? selectedFiles[0] : undefined;

      // If no file is selected, check if documentUrl is provided (fallback)
      if (!file && (!documentUrl || documentUrl.trim() === '')) {
        setSubmitStatus('error');
        setMessage('Please upload a proposal document (PDF or DOCX).');
        setIsSubmitting(false);
        return;
      }

      // Prepare payload - document_url is not needed when file is provided
      const payload: CreateProposalSubmissionRequest = {
        title: projectTitle.trim(),
        abstract: abstract.trim(),
        document_url: file ? '' : documentUrl, // Empty string when file is provided, use documentUrl only if no file
        category: category.trim(),
        subfield: subfield ? subfield.trim() : '', // Use empty string if not provided
        window_id: windowIdNumber,
        submit: shouldSubmit,
      };

      // Submit with file (multipart/form-data) or without file (JSON)
      const res = await studentProposalApi.submitProposal(payload, file);

      if (res.success) {
        if (shouldSubmit) {
          setSubmitStatus('success');
          setMessage(res.message || 'Application submitted successfully!');
          // Clear form on success
          setProjectTitle('');
          setAbstract('');
          setSubfield('');
          setCategory('');
          setSelectedFiles([]);
          setDocumentUrl('');
        } else {
          setSubmitStatus('draft');
          setMessage(res.message || 'Application saved as draft successfully!');
        }
      } else {
        setSubmitStatus('error');
        setMessage(res.message || 'Failed to submit application.');
      }
    } catch (error) {
      setSubmitStatus('error');
      setMessage('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="p-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div className="flex items-center gap-4 mb-4 md:mb-0">
              <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary-50 text-primary-700">
                <FileText size={24} className="text-primary-700" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Proposal Application</h1>
                <p className="text-gray-600 mt-1">
                  Submit your proposal for review and evaluation.
                </p>
              </div>
            </div>

            {/* Status Indicators */}
            <div className="flex gap-2">
              <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${submitStatus === 'draft' ? 'bg-warning/10 text-warning border border-warning/20' : 'bg-gray-100 text-gray-600 border border-gray-200'}`}>
                <Clock size={16} />
                <span>Draft</span>
              </div>
              <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${submitStatus === 'success' ? 'bg-success/10 text-success border border-success/20' : 'bg-gray-100 text-gray-600 border border-gray-200'}`}>
                <CheckCircle size={16} />
                <span>Submitted</span>
              </div>
            </div>
          </div>



          {/* Application Form */}
          <Card variant="default" padding="large" className="bg-white">
            {/* Form Header */}
            <div className="mb-8 pb-6 border-b-2 border-gray-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-sm">
                  <FileEdit size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Application Details
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Please complete all required fields below
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-medium border border-primary-100">
                  <CheckCircle size={14} />
                  Required fields
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-50 text-gray-600 rounded-full text-xs font-medium border border-gray-200">
                  <FileText size={14} />
                  PDF/DOCX files
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <TextInput
                name="projectTitle"
                label="Project Title"
                placeholder="Enter project title"
                value={projectTitle}
                onChange={setProjectTitle}
                required
              />

              <TextInput
                name="subfield"
                label="Subfield"
                placeholder="Enter subfield"
                value={subfield}
                onChange={setSubfield}
                required
              />

              <SelectInput
                name="category"
                label="Category"
                placeholder="Select a category"
                value={category}
                onChange={(value) => setCategory(String(value))}
                required
                options={[
                  { value: "research", label: "Research" },
                  { value: "development", label: "Development" },
                  { value: "innovation", label: "Innovation" },
                  { value: "entrepreneurship", label: "Entrepreneurship" },
                  { value: "social-impact", label: "Social Impact" },
                  { value: "technology", label: "Technology" },
                  { value: "other", label: "Other" },
                ]}
              />

              <TextAreaInput
                name="abstract"
                label="Abstract"
                placeholder="Enter project abstract"
                value={abstract}
                onChange={setAbstract}
                required
                rows={6}
                helperText="Provide a brief overview of your project"
              />

              <FileUploadInput
                name="proposalDocument"
                label="Upload Proposal Document"
                value={selectedFiles}
                onChange={(files) => {
                  setSelectedFiles(files);
                  // No need to create blob URL - we'll send the actual file via multipart/form-data
                  // Clear documentUrl when file is selected (we'll use the actual file instead)
                  if (files.length > 0) {
                    setDocumentUrl('');
                  } else {
                    setDocumentUrl("");
                  }
                }}
                accept=".pdf,.docx"
                maxFiles={1}
                maxSize={10}
                helperText="Accepted formats: PDF, DOCX (max 10MB). The file will be uploaded to the server."
              />

              {/* Status Message */}
              {message && (
                <div className={`flex items-center gap-3 p-4 rounded-lg border mb-6 ${submitStatus === 'success'
                    ? 'bg-success/10 text-success border-success/20'
                    : submitStatus === 'error'
                      ? 'bg-error/10 text-error border-error/20'
                      : 'bg-warning/10 text-warning border-warning/20'
                  }`}>
                  {submitStatus === 'success' ? (
                    <CheckCircle size={20} className="flex-shrink-0" />
                  ) : submitStatus === 'error' ? (
                    <AlertCircle size={20} className="flex-shrink-0" />
                  ) : (
                    <Clock size={20} className="flex-shrink-0" />
                  )}
                  <span className="text-sm font-medium">{message}</span>
                </div>
              )}


              <div className="flex space-x-3">
                <Buttons
                  variant="contained"
                  color="primary"
                  size="medium"
                  onClick={() => { if (!isSubmitting) handleSubmit(false); }}
                  disabled={isSubmitting}
                >
                  Save as Draft
                </Buttons>
                <Buttons
                  variant="contained"
                  color="primary"
                  size="medium"
                  onClick={() => { if (!isSubmitting) handleSubmit(true); }}
                  disabled={isSubmitting}
                >
                  Submit Application
                </Buttons>
              </div>
            </div>
          </Card>







          {/* Help Section */}
          {/*
          <div className="">
            <h3 className="">Need Help?</h3>

            <div className="">

              <div className="">
                <h4>Application Guidelines</h4>
                <p>Review our comprehensive guide for writing effective project proposals.</p>
              </div>

              <div className="">
                <h4>Document Requirements</h4>
                <p>Ensure all required documents are uploaded in the correct format.</p>
              </div>

              <div className="">
                <h4>Contact Support</h4>
                <p>Get assistance from our support team if you have any questions.</p>
              </div>
            </div>
          </div> 
          */}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
