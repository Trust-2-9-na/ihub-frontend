import React, { useState, useEffect } from 'react';
import { TextInput, TextAreaInput, DateInput } from '../../inputs';
import { Buttons } from '../../buttons';

interface Cohort {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
}

type CreateCohortRequest = {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
};

type UpdateCohortRequest = CreateCohortRequest;

interface CohortFormProps {
  cohort?: Cohort | null;
  onSubmit: (data: CreateCohortRequest | UpdateCohortRequest) => Promise<boolean>;
  onCancel: () => void;
  title: string;
}

export function CohortForm({ cohort, onSubmit, onCancel, title }: CohortFormProps) {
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

  const handleChange = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
      <div className="relative mx-auto w-full max-w-2xl bg-white rounded-lg shadow-lg">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <Buttons 
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Buttons>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <TextInput
              label="Cohort Name"
              name="name"
              value={formData.name}
              onChange={(value) => handleChange('name', value)}
              placeholder="Enter cohort name"
              required
              error={errors.name}
            />

            {/* Description */}
            <TextAreaInput
              label="Description"
              name="description"
              value={formData.description}
              onChange={(value) => handleChange('description', value)}
              rows={4}
              placeholder="Enter cohort description"
              required
              error={errors.description}
            />

            {/* Date Range */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DateInput
                label="Start Date"
                name="startDate"
                value={formData.startDate}
                onChange={(value) => handleChange('startDate', value)}
                required
                error={errors.startDate}
              />

              <DateInput
                label="End Date"
                name="endDate"
                value={formData.endDate}
                onChange={(value) => handleChange('endDate', value)}
                required
                error={errors.endDate}
              />
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <Buttons 
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </Buttons>
              <Buttons 
                type="submit"
                disabled={loading}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : (cohort ? 'Update Cohort' : 'Create Cohort')}
              </Buttons>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
