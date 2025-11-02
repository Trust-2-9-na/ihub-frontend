import React, { useState } from 'react';
import { ProposalWindow } from '../../../types/window';

import { Buttons } from '../../buttons/index';
import { TextInput, TextAreaInput, FileUploadInput } from '../../inputs';
interface ProposalSubmissionFormProps {
  window: ProposalWindow;
  onSubmit: (data: ProposalSubmissionData) => Promise<boolean>;
  onCancel: () => void;
}

interface ProposalSubmissionData {
  title: string;
  subfield: string;
  abstract: string;
  categories: string;
  document_url: string;
  window_id: number;
  submit: boolean;
}

export default function ProposalSubmissionForm({ window, onSubmit, onCancel }: ProposalSubmissionFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    subfield: '',
    abstract: '',
    categories: '',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [documentUrl, setDocumentUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Proposal title is required';
    }

    if (!formData.subfield.trim()) {
      newErrors.subfield = 'Subfield is required';
    }

    if (!formData.abstract.trim()) {
      newErrors.abstract = 'Abstract is required';
    }

    if (!formData.categories.trim()) {
      newErrors.categories = 'Categories is required';
    }

    // File is only required for submission, not for drafts
    if (files.length === 0) {
      newErrors.file = 'Proposal document is required for submission';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Function to upload file and get document URL
  const uploadFile = async (file: File): Promise<string> => {
    // For now, we'll create a mock URL. In a real implementation, 
    // this would upload to a file storage service and return the URL
    return new Promise((resolve) => {
      // Simulate file upload delay
      setTimeout(() => {
        // In a real app, this would be the actual uploaded file URL
        const mockUrl = `https://example.com/uploads/${file.name}`;
        resolve(mockUrl);
      }, 1000);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      // Upload file first to get document URL
      let documentUrl = '';
      if (files.length > 0) {
        documentUrl = await uploadFile(files[0]); // Use first file
        setDocumentUrl(documentUrl);
      }

      const submitData: ProposalSubmissionData = {
        title: formData.title.trim(),
        subfield: formData.subfield.trim(),
        abstract: formData.abstract.trim(),
        categories: formData.categories.trim(),
        document_url: documentUrl,
        window_id: parseInt(window.id), // Automatically set from the selected window
        submit: true, // Submit the proposal
      };

      const success = await onSubmit(submitData);
      
      if (success) {
        setFormData({
          title: '',
          subfield: '',
          abstract: '',
          categories: '',
        });
        setFiles([]);
        setDocumentUrl('');
        setErrors({});
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      setErrors({ file: 'Failed to upload document. Please try again.' });
    }
    
    setLoading(false);
  };

  const handleSaveDraft = async () => {
    if (!formData.title.trim() || !formData.subfield.trim() || !formData.abstract.trim() || !formData.categories.trim()) {
      setErrors({ 
        title: !formData.title.trim() ? 'Title is required for draft' : '',
        subfield: !formData.subfield.trim() ? 'Subfield is required for draft' : '',
        abstract: !formData.abstract.trim() ? 'Abstract is required for draft' : '',
        categories: !formData.categories.trim() ? 'Categories is required for draft' : '',
      });
      return;
    }

    // For drafts, file is optional
    if (files.length > 0) {
      // If file is selected, upload it first
      try {
        const documentUrl = await uploadFile(files[0]); // Use first file
        setDocumentUrl(documentUrl);
      } catch (error) {
        console.error('Error uploading file for draft:', error);
        setErrors({ file: 'Failed to upload document. Please try again.' });
        return;
      }
    }

    setLoading(true);
    
    try {
      // For draft, we can save without file upload
      const submitData: ProposalSubmissionData = {
        title: formData.title.trim(),
        subfield: formData.subfield.trim(),
        abstract: formData.abstract.trim(),
        categories: formData.categories.trim(),
        document_url: documentUrl || '', // Use existing URL if available
        window_id: parseInt(window.id), // Automatically set from the selected window
        submit: false, // Save as draft
      };

      const success = await onSubmit(submitData);
      
      if (success) {
        setFormData({
          title: '',
          subfield: '',
          abstract: '',
          categories: '',
        });
        setFiles([]);
        setDocumentUrl('');
        setErrors({});
      }
    } catch (error) {
      console.error('Error saving draft:', error);
    }
    
    setLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // File handling is now managed by FileUploadInput component
  // No need for separate handleFileChange function

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 xl:w-1/2 shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Submit Proposal</h3>
              <p className="text-sm text-gray-500">Window: {window.title}</p>
            </div>
            <Buttons onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Buttons>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Proposal Information Section */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Proposal Information</h4>
              
              <TextInput
                label="Proposal Title"
                name="title"
                value={formData.title}
                onChange={(value) => setFormData(prev => ({ ...prev, title: value }))}
                placeholder="Enter your proposal title"
                required
                error={errors.title}
              />

              <TextInput
                label="Subfield"
                name="subfield"
                value={formData.subfield}
                onChange={(value) => setFormData(prev => ({ ...prev, subfield: value }))}
                placeholder="Enter the subfield of your research"
                required
                error={errors.subfield}
              />

              <TextAreaInput
                label="Abstract"
                name="abstract"
                value={formData.abstract}
                onChange={(value) => setFormData(prev => ({ ...prev, abstract: value }))}
                placeholder="Provide a comprehensive abstract of your proposal (minimum 200 words)"
                rows={6}
                required
                error={errors.abstract}
                helperText={`Word count: ${formData.abstract.trim().split(/\s+/).filter(word => word.length > 0).length}`}
              />

              <TextInput
                label="Categories"
                name="categories"
                value={formData.categories}
                onChange={(value) => setFormData(prev => ({ ...prev, categories: value }))}
                placeholder="Enter research categories (comma-separated)"
                required
                error={errors.categories}
              />
            </div>

            {/* Document Upload Section */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Document Upload</h4>
              
              <FileUploadInput
                label="Proposal Document"
                name="files"
                value={files}
                onChange={setFiles}
                accept=".pdf,.doc,.docx"
                maxSize={10}
                multiple={false}
                showPreview
                error={errors.file}
                helperText="Accepted formats: PDF, DOC, DOCX. Maximum file size: 10MB"
              />
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200">
              <div className="text-sm text-gray-500">
                <p>* Required fields</p>
                <p className="text-xs mt-1">Draft can be saved without document upload. Document is required for submission.</p>
              </div>
              <div className="flex items-center space-x-3">
                <Buttons type="button"
                  onClick={onCancel}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </Buttons>
                <Buttons type="button"
                  onClick={handleSaveDraft}
                  disabled={loading || !formData.title.trim() || !formData.subfield.trim() || !formData.abstract.trim() || !formData.categories.trim()}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : 'Save Draft'}
                </Buttons>
                <Buttons variant="contained" color="add" type="submit"
                  disabled={loading}
                  
                >
                  {loading ? 'Submitting...' : 'Submit Proposal'}
                </Buttons>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
