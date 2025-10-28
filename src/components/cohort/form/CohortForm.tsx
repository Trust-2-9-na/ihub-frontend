import React, { useState, useEffect } from 'react';
import { TextInput, TextAreaInput } from '../../inputs';
import { Buttons } from '../../buttons';
import { Calendar, X, Plus, Edit3, Users } from 'lucide-react';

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
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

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

  // Real-time validation for date fields
  const validateDateField = (field: 'startDate' | 'endDate', value: string) => {
    const errors = { ...formErrors };

    if (field === 'startDate') {
      if (!value) {
        errors.startDate = 'Start date is required';
      } else {
        const startDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (startDate < today) {
          errors.startDate = 'Start date cannot be in the past';
        } else {
          delete errors.startDate;
        }

        // Check end date relationship
        if (formData.endDate) {
          const endDate = new Date(formData.endDate);
          if (startDate >= endDate) {
            errors.endDate = 'End date must be after start date';
          } else {
            delete errors.endDate;
          }
        }
      }
    }

    if (field === 'endDate') {
      if (!value) {
        errors.endDate = 'End date is required';
      } else {
        const endDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (endDate < today) {
          errors.endDate = 'End date cannot be in the past';
        } else {
          delete errors.endDate;
        }

        // Check start date relationship
        if (formData.startDate) {
          const startDate = new Date(formData.startDate);
          if (startDate >= endDate) {
            errors.endDate = 'End date must be after start date';
          } else {
            delete errors.endDate;
          }
        }
      }
    }

    setFormErrors(errors);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    // Validate dates using the same logic as validateDateField
    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
    } else {
      const startDate = new Date(formData.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (startDate < today) {
        newErrors.startDate = 'Start date cannot be in the past';
      }
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
    } else {
      const endDate = new Date(formData.endDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (endDate < today) {
        newErrors.endDate = 'End date cannot be in the past';
      }
    }

    if (formData.startDate && formData.endDate && formData.startDate >= formData.endDate) {
      newErrors.endDate = 'End date must be after start date';
    }

    setErrors(newErrors);
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('📝 CohortForm handleSubmit called');
    
    const isValid = validateForm();
    console.log('✅ CohortForm validation result:', isValid);
    
    if (!isValid) {
      console.log('❌ CohortForm validation failed, errors:', errors);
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

      console.log('📤 CohortForm calling onSubmit with:', submitData);
      const success = await onSubmit(submitData);
      console.log('📥 CohortForm onSubmit returned:', success);
      
      if (success) {
        console.log('✅ CohortForm closing form (success=true)');
        onCancel();
      } else {
        console.log('❌ CohortForm keeping form open (success=false)');
      }
    } catch (error) {
      console.error('❌ Error submitting form:', error);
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
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-xl">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              {cohort ? (
                <Edit3 className="w-6 h-6 text-blue-600" />
              ) : (
                <Plus className="w-6 h-6 text-blue-600" />
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {cohort ? 'Edit Cohort' : 'Create New Cohort'}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                {cohort ? 'Update the cohort details' : 'Set up a new cohort for students'}
              </p>
            </div>
          </div>
          <Buttons
            onClick={onCancel}
            variant="contained"
            color="error"
            size="medium"
            className="p-2"
          >
            <X size={20} />
          </Buttons>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Users className="w-5 h-5 text-blue-600" />
                <h4 className="text-lg font-semibold text-gray-900">Basic Information</h4>
              </div>

              <TextInput
                label="Cohort Name"
                name="name"
                value={formData.name}
                onChange={(value) => handleChange('name', value)}
                placeholder="Enter cohort name"
                required
                error={errors.name}
                helperText="Choose a clear and descriptive name for this cohort"
              />

              <TextAreaInput
                label="Description"
                name="description"
                value={formData.description}
                onChange={(value) => handleChange('description', value)}
                rows={4}
                placeholder="Enter cohort description"
                required
                error={errors.description}
                helperText="Provide a detailed description of the cohort's purpose and goals"
              />
            </div>

            {/* Timeline */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <Calendar className="w-5 h-5 text-blue-600" />
                <h4 className="text-lg font-semibold text-gray-900">Timeline</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="input-container">
                  <label htmlFor="startDate" className="input-label">
                    Start Date<span className="input-label-required">*</span>
                  </label>
                  <div className="input-wrapper">
                    <input
                      id="startDate"
                      name="startDate"
                      type="date"
                      value={formData.startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormData(prev => ({ ...prev, startDate: value }));
                        validateDateField('startDate', value);
                      }}
                      required
                      className={`input-field ${formErrors.startDate ? 'input-field-error' : 'input-field-default'}`}
                    />
                  </div>
                  {formErrors.startDate && (
                    <div className="input-message-container">
                      <div className="input-error-message">
                        <span className="input-error-text">{formErrors.startDate}</span>
                      </div>
                    </div>
                  )}
                  {!formErrors.startDate && (
                    <div className="input-message-container">
                      <div className="input-helper-text">When the cohort will begin</div>
                    </div>
                  )}
                </div>

                <div className="input-container">
                  <label htmlFor="endDate" className="input-label">
                    End Date<span className="input-label-required">*</span>
                  </label>
                  <div className="input-wrapper">
                    <input
                      id="endDate"
                      name="endDate"
                      type="date"
                      value={formData.endDate}
                      min={formData.startDate || new Date().toISOString().split('T')[0]}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormData(prev => ({ ...prev, endDate: value }));
                        validateDateField('endDate', value);
                      }}
                      required
                      className={`input-field ${formErrors.endDate ? 'input-field-error' : 'input-field-default'}`}
                    />
                  </div>
                  {formErrors.endDate && (
                    <div className="input-message-container">
                      <div className="input-error-message">
                        <span className="input-error-text">{formErrors.endDate}</span>
                      </div>
                    </div>
                  )}
                  {!formErrors.endDate && (
                    <div className="input-message-container">
                      <div className="input-helper-text">When the cohort will end</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <Buttons 
                type="button"
                onClick={onCancel}
                variant="contained"
                color="error"
                size="medium"
              >
                Cancel
              </Buttons>
              <Buttons 
                type="submit"
                disabled={loading}
                variant="contained"
                color="primary"
                size="medium"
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
