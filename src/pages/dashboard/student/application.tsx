import React, { useState } from "react";
import DashboardLayout from '../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../guards/ProtectedRoute';
import ApplicationForm from "../../../components/forms/ApplicationForm";
import { CheckCircle, AlertCircle, FileText, Clock, BookOpen, FileCheck, HelpCircle } from "lucide-react";
import { Buttons } from '../../../components/buttons';
import { TextInput, SelectInput, FileUploadInput } from '../../../components/inputs';

interface ApplicationData {
  projectTitle: string;
  department: string;
  subfield: string;
  category: string;
  proposalFiles: File[];
  isDraft?: boolean;
}

export default function StudentApplication() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error' | 'draft'>('idle');
  const [message, setMessage] = useState("");
  
  // Form state
  const [formData, setFormData] = useState({
    projectTitle: '',
    department: '',
    subfield: '',
    category: '',
    proposalFiles: [] as File[]
  });

  const handleSubmit = async (data: ApplicationData) => {
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setMessage("");

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (data.isDraft) {
        setSubmitStatus('draft');
        setMessage("Application saved as draft successfully!");
      } else {
        setSubmitStatus('success');
        setMessage("Application submitted successfully! You will receive a confirmation email shortly.");
      }
    } catch (error) {
      setSubmitStatus('error');
      setMessage("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="space-y-6 p-6">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FileText size={32} className="text-blue-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Project Application</h1>
                  <p className="text-gray-600 mt-1">
                    Submit your project proposal for review and approval
                  </p>
                </div>
              </div>
              
              {/* Status Indicators */}
              <div className="flex items-center space-x-3">
                <div className={`flex items-center space-x-2 px-3 py-2 rounded-full text-sm font-medium ${
                  submitStatus === 'draft' 
                    ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' 
                    : 'bg-gray-100 text-gray-600 border border-gray-200'
                }`}>
                  <Clock size={16} />
                  <span>Draft</span>
                </div>
                <div className={`flex items-center space-x-2 px-3 py-2 rounded-full text-sm font-medium ${
                  submitStatus === 'success' 
                    ? 'bg-green-100 text-green-800 border border-green-200' 
                    : 'bg-gray-100 text-gray-600 border border-gray-200'
                }`}>
                  <CheckCircle size={16} />
                  <span>Submitted</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status Message */}
          {message && (
            <div className={`flex items-center space-x-3 p-4 rounded-lg border ${
              submitStatus === 'success' 
                ? 'bg-green-50 text-green-800 border-green-200' 
                : submitStatus === 'error' 
                ? 'bg-red-50 text-red-800 border-red-200' 
                : 'bg-yellow-50 text-yellow-800 border-yellow-200'
            }`}>
              {submitStatus === 'success' ? (
                <CheckCircle size={20} className="text-green-600" />
              ) : submitStatus === 'error' ? (
                <AlertCircle size={20} className="text-red-600" />
              ) : (
                <Clock size={20} className="text-yellow-600" />
              )}
              <span className="font-medium">{message}</span>
            </div>
          )}

          {/* Application Form */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Project Application Form</h2>
              <p className="text-gray-600">Fill out the form below to submit your project proposal</p>
            </div>

            <div className="space-y-6">
              <TextInput
                label="Project Title"
                name="projectTitle"
                value={formData.projectTitle}
                onChange={(value) => setFormData(prev => ({ ...prev, projectTitle: value }))}
                placeholder="Enter your project title"
                required
                helperText="Choose a clear and descriptive title for your project"
              />

              <TextInput
                label="Department"
                name="department"
                value={formData.department}
                onChange={(value) => setFormData(prev => ({ ...prev, department: value }))}
                placeholder="Enter your department"
                required
                helperText="Specify the department or faculty you belong to"
              />

              <TextInput
                label="Subfield"
                name="subfield"
                value={formData.subfield}
                onChange={(value) => setFormData(prev => ({ ...prev, subfield: value }))}
                placeholder="Enter your research subfield"
                required
                helperText="Specify the specific area or subfield of your research"
              />

              <SelectInput
                label="Category"
                name="category"
                value={formData.category}
                onChange={(value) => setFormData(prev => ({ ...prev, category: String(value) }))}
                options={[
                  { value: '', label: 'Select a category' },
                  { value: 'research', label: 'Research' },
                  { value: 'development', label: 'Development' },
                  { value: 'innovation', label: 'Innovation' },
                  { value: 'entrepreneurship', label: 'Entrepreneurship' },
                  { value: 'social-impact', label: 'Social Impact' },
                  { value: 'technology', label: 'Technology' },
                  { value: 'other', label: 'Other' }
                ]}
                required
                helperText="Choose the category that best describes your project"
              />

              <FileUploadInput
                label="Proposal Documents"
                name="proposalFiles"
                value={formData.proposalFiles}
                onChange={(files) => setFormData(prev => ({ ...prev, proposalFiles: files }))}
                accept=".pdf,.doc,.docx"
                multiple
                maxFiles={5}
                maxSize={10}
                helperText="Upload your proposal documents (PDF, DOC, DOCX). Maximum 5 files, 10MB each."
              />

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                <Buttons 
                  variant="contained" 
                  color="primary"
                  size="medium"
                  onClick={() => handleSubmit({ ...formData, isDraft: true } as ApplicationData)}
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none"
                >
                  <Clock size={16} className="mr-2" />
                  Save as Draft
                </Buttons>
                <Buttons 
                  variant="contained" 
                  color="primary"
                  size="medium"
                  onClick={() => handleSubmit({ ...formData, isDraft: false } as ApplicationData)}
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none"
                >
                  <CheckCircle size={16} className="mr-2" />
                  Submit Application
                </Buttons>
              </div>
            </div>
          </div>

          {/* Help Section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <HelpCircle size={24} className="text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">Need Help?</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors duration-200">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <BookOpen size={20} className="text-green-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Application Guidelines</h4>
                </div>
                <p className="text-gray-600 text-sm">
                  Review our comprehensive guide for writing effective project proposals and understanding the application process.
                </p>
                <Buttons 
                  variant="contained" 
                  color="primary" 
                  size="small"
                  className="mt-3"
                  onClick={() => window.open('/guidelines', '_blank')}
                >
                  View Guidelines
                </Buttons>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors duration-200">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FileCheck size={20} className="text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Document Requirements</h4>
                </div>
                <p className="text-gray-600 text-sm">
                  Ensure all required documents are uploaded in the correct format and meet the specified requirements.
                </p>
                <Buttons 
                  variant="contained" 
                  color="primary" 
                  size="small"
                  className="mt-3"
                  onClick={() => window.open('/requirements', '_blank')}
                >
                  View Requirements
                </Buttons>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors duration-200">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <HelpCircle size={20} className="text-purple-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900">Contact Support</h4>
                </div>
                <p className="text-gray-600 text-sm">
                  Get assistance from our support team if you have any questions or need help with your application.
                </p>
                <Buttons 
                  variant="contained" 
                  color="primary" 
                  size="small"
                  className="mt-3"
                  onClick={() => window.open('/support', '_blank')}
                >
                  Contact Support
                </Buttons>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
