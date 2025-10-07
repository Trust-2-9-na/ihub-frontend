import React, { useState } from 'react';
import { ProposalWindow } from '../../../types/window';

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
  const [file, setFile] = useState<File | null>(null);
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
    if (!file) {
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
      if (file) {
        documentUrl = await uploadFile(file);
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
        setFile(null);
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
    if (file) {
      // If file is selected, upload it first
      try {
        const documentUrl = await uploadFile(file);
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
        setFile(null);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      // Check file size (10MB limit)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, file: 'File size must be less than 10MB' }));
        return;
      }
      setFile(selectedFile);
      // Clear file error when user selects a file
      if (errors.file) {
        setErrors(prev => ({ ...prev, file: '' }));
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 xl:w-1/2 shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Submit Proposal</h3>
              <p className="text-sm text-gray-500">Window: {window.title}</p>
            </div>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Proposal Information Section */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Proposal Information</h4>
              
              {/* Proposal Title */}
              <div className="mb-4">
                <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                  Proposal Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.title ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter your proposal title"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
              </div>

              {/* Subfield */}
              <div className="mb-4">
                <label htmlFor="subfield" className="block text-sm font-medium text-gray-700">
                  Subfield *
                </label>
                <input
                  type="text"
                  id="subfield"
                  name="subfield"
                  value={formData.subfield}
                  onChange={handleChange}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.subfield ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter the subfield of your research"
                />
                {errors.subfield && (
                  <p className="mt-1 text-sm text-red-600">{errors.subfield}</p>
                )}
              </div>

              {/* Abstract */}
              <div className="mb-4">
                <label htmlFor="abstract" className="block text-sm font-medium text-gray-700">
                  Abstract *
                </label>
                <textarea
                  id="abstract"
                  name="abstract"
                  rows={6}
                  value={formData.abstract}
                  onChange={handleChange}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.abstract ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Provide a comprehensive abstract of your proposal (minimum 200 words)"
                />
                {errors.abstract && (
                  <p className="mt-1 text-sm text-red-600">{errors.abstract}</p>
                )}
                <p className="mt-1 text-xs text-gray-500">
                  Word count: {formData.abstract.trim().split(/\s+/).filter(word => word.length > 0).length}
                </p>
              </div>

              {/* Categories */}
              <div>
                <label htmlFor="categories" className="block text-sm font-medium text-gray-700">
                  Categories *
                </label>
                <input
                  type="text"
                  id="categories"
                  name="categories"
                  value={formData.categories}
                  onChange={handleChange}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.categories ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter the categories (e.g., engineering, science, technology)"
                />
                {errors.categories && (
                  <p className="mt-1 text-sm text-red-600">{errors.categories}</p>
                )}
              </div>
            </div>

            {/* Document Upload Section */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Document Upload</h4>
              
              <div>
                <label htmlFor="files" className="block text-sm font-medium text-gray-700">
                  Proposal Document *
                </label>
                <input
                  type="file"
                  id="file"
                  onChange={handleFileChange}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                    errors.file ? 'border-red-300' : 'border-gray-300'
                  }`}
                  accept=".pdf,.doc,.docx"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Accepted formats: PDF, DOC, DOCX. Maximum file size: 10MB
                </p>
                {errors.file && (
                  <p className="mt-1 text-sm text-red-600">{errors.file}</p>
                )}
                
                {file && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 mb-2">Selected document:</p>
                    <div className="flex items-center justify-between bg-white px-3 py-2 rounded border">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-sm text-gray-700">{file.name}</span>
                        <span className="text-xs text-gray-500 ml-2">
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFile(null)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200">
              <div className="text-sm text-gray-500">
                <p>* Required fields</p>
                <p className="text-xs mt-1">Draft can be saved without document upload. Document is required for submission.</p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={loading || !formData.title.trim() || !formData.subfield.trim() || !formData.abstract.trim() || !formData.categories.trim()}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Saving...' : 'Save Draft'}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Submitting...' : 'Submit Proposal'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
