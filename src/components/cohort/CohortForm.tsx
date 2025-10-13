import React, { useState, useEffect } from 'react';
import { Cohort, CreateCohortRequest, UpdateCohortRequest } from '../../../types/cohort';

import { Buttons } from '../buttons/index';
interface CohortFormProps {
  cohort?: Cohort | null;
  onSubmit: (data: CreateCohortRequest | UpdateCohortRequest) => Promise<boolean>;
  onCancel: () => void;
  title: string;
}

export default function CohortForm({ cohort, onSubmit, onCancel, title }: CohortFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (cohort) {
      setFormData({
        name: cohort.name,
        description: cohort.description,
        startDate: cohort.startDate.split('T')[0], // Convert to YYYY-MM-DD format
        endDate: cohort.endDate.split('T')[0],
      });
    }
  }, [cohort]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    }

    if (formData.startDate && formData.endDate && formData.startDate >= formData.endDate) {
      newErrors.endDate = 'End date must be after start date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const submitData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        startDate: formData.startDate,
        endDate: formData.endDate,
      };

      const success = await onSubmit(submitData);
      if (success) {
        onCancel();
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 overflow-y-auto h-full w-full z-50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative mx-auto w-full max-w-2xl shadow-2xl rounded-2xl bg-white border border-gray-200">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">{title}</h3>
            </div>
            <Buttons onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200 p-2 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Buttons>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div className="flex flex-col gap-3 relative">
              <label htmlFor="name" className="text-sm font-semibold text-slate-800 tracking-wide">
                Cohort Name *
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-5 py-4 border rounded-xl text-base font-medium transition-all duration-300 bg-gradient-to-br from-white to-slate-50 shadow-sm text-slate-800 ${
                    errors.name 
                      ? 'border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                  } focus:outline-none focus:bg-white focus:shadow-lg focus:-translate-y-0.5`}
                  placeholder="Enter cohort name"
                />
              </div>
              {errors.name && (
                <div className="flex items-center space-x-1">
                  <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm text-red-600 font-medium">{errors.name}</p>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="flex flex-col gap-3 relative">
              <label htmlFor="description" className="text-sm font-semibold text-slate-800 tracking-wide">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className={`w-full px-5 py-4 border rounded-xl text-base font-medium transition-all duration-300 bg-gradient-to-br from-white to-slate-50 shadow-sm text-slate-800 min-h-[120px] resize-y leading-relaxed ${
                  errors.description 
                    ? 'border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100' 
                    : 'border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                } focus:outline-none focus:bg-white focus:shadow-lg focus:-translate-y-0.5`}
                placeholder="Enter cohort description"
              />
              {errors.description && (
                <div className="flex items-center space-x-1">
                  <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <p className="text-sm text-red-600 font-medium">{errors.description}</p>
                </div>
              )}
            </div>

            {/* Date Range */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-3 relative">
                <label htmlFor="startDate" className="text-sm font-semibold text-slate-800 tracking-wide">
                  Start Date *
                </label>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    className={`w-full px-5 py-4 border rounded-xl text-base font-medium transition-all duration-300 bg-gradient-to-br from-white to-slate-50 shadow-sm text-slate-800 ${
                      errors.startDate 
                        ? 'border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100' 
                        : 'border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                    } focus:outline-none focus:bg-white focus:shadow-lg focus:-translate-y-0.5`}
                  />
                </div>
                {errors.startDate && (
                  <div className="flex items-center space-x-1">
                    <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-red-600 font-medium">{errors.startDate}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3 relative">
                <label htmlFor="endDate" className="text-sm font-semibold text-slate-800 tracking-wide">
                  End Date *
                </label>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    className={`w-full px-5 py-4 border rounded-xl text-base font-medium transition-all duration-300 bg-gradient-to-br from-white to-slate-50 shadow-sm text-slate-800 ${
                      errors.endDate 
                        ? 'border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100' 
                        : 'border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                    } focus:outline-none focus:bg-white focus:shadow-lg focus:-translate-y-0.5`}
                  />
                </div>
                {errors.endDate && (
                  <div className="flex items-center space-x-1">
                    <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-red-600 font-medium">{errors.endDate}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-8 border-t border-gray-200">
              <Buttons type="button"
                onClick={onCancel}
                className="px-6 py-2.5 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-md"
              >
                Cancel
              </Buttons>
              <Buttons type="submit"
                disabled={loading}
                className="px-6 py-2.5 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none  disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5"
              >
                {loading ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </div>
                ) : (
                  cohort ? 'Update Cohort' : 'Create Cohort'
                )}
              </Buttons>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
