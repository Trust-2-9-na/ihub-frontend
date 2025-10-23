"use client";
import React, { useState, useEffect } from 'react';
import { User } from '../../context/AuthContext';
import { updateUserProfile, ProfileUpdateData, StudentProfileData, MentorProfileData, SupervisorProfileData } from '../../lib/api/users';
import { TextInput, TextAreaInput, NumberInput, SelectInput } from '../inputs';

interface ProfileCompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onProfileComplete: () => void;
}

export default function ProfileCompletionModal({
  isOpen,
  onClose,
  user,
  onProfileComplete
}: ProfileCompletionModalProps) {
  const [formData, setFormData] = useState<ProfileUpdateData>(() => {
    // Initialize form data based on user role
    const baseData = {
      first_name: user?.first_name || "",
      last_name: user?.last_name || "",
      phone: user?.phone || "",
      address: user?.address || "",
      bio: user?.bio || "",
    };

    switch (user?.role) {
      case "student":
        return {
          ...baseData,
          school: user?.school || "",
          program: user?.program || "",
          year_of_study: user?.year_of_study || "",
        } as StudentProfileData;
      case "mentor":
        return {
          ...baseData,
          department: user?.department || "",
          organization: user?.organization || "",
          expertise: user?.expertise || "",
          years_exp: user?.years_exp || 0,
        } as MentorProfileData;
      case "supervisor":
        return {
          ...baseData,
          department: user?.department || "",
          organization: user?.organization || "",
          expertise: user?.expertise || "",
          years_exp: user?.years_exp || 0,
        } as SupervisorProfileData;
      default:
        return baseData as StudentProfileData;
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Base validation
    if (!formData.first_name.trim()) newErrors.first_name = "First name is required";
    if (!formData.last_name.trim()) newErrors.last_name = "Last name is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    if (!formData.bio.trim()) newErrors.bio = "Bio is required";

    // Role-specific validation
    if (user.role === 'student') {
      const studentData = formData as StudentProfileData;
      if (!studentData.school.trim()) newErrors.school = "School is required";
      if (!studentData.program.trim()) newErrors.program = "Program is required";
      if (!studentData.year_of_study.trim()) newErrors.year_of_study = "Year of study is required";
    } else if (user.role === 'mentor' || user.role === 'supervisor') {
      const mentorData = formData as MentorProfileData;
      if (!mentorData.department.trim()) newErrors.department = "Department is required";
      if (!mentorData.organization.trim()) newErrors.organization = "Organization is required";
      if (!mentorData.expertise.trim()) newErrors.expertise = "Expertise is required";
      if (!mentorData.years_exp || mentorData.years_exp <= 0) newErrors.years_exp = "Years of experience must be greater than 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await updateUserProfile(user.id, formData, user.role);
      
      if (response.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setTimeout(() => {
          onProfileComplete();
        }, 1500);
      } else {
        setMessage({ type: 'error', text: response.message || 'Failed to update profile' });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: 'An error occurred while updating your profile' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Complete Your Profile</h2>
                <p className="text-sm text-gray-600">Please fill in all required information to access the dashboard</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              disabled={isLoading}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Message */}
          {message && (
            <div className={`mb-4 p-3 rounded-lg ${
              message.type === 'success' 
                ? 'bg-green-100 text-green-800 border border-green-200' 
                : 'bg-red-100 text-red-800 border border-red-200'
            }`}>
              {message.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextInput
                  label="First Name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={(value) => handleInputChange('first_name', value)}
                  placeholder="Enter your first name"
                  required
                  error={errors.first_name}
                />

                <TextInput
                  label="Last Name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={(value) => handleInputChange('last_name', value)}
                  placeholder="Enter your last name"
                  required
                  error={errors.last_name}
                />
              </div>

              <TextInput
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={(value) => handleInputChange('phone', value)}
                placeholder="Enter your phone number"
                required
                error={errors.phone}
              />

              <TextAreaInput
                label="Address"
                name="address"
                value={formData.address}
                onChange={(value) => handleInputChange('address', value)}
                placeholder="Enter your address"
                required
                error={errors.address}
                rows={3}
              />

              <TextAreaInput
                label="Bio"
                name="bio"
                value={formData.bio}
                onChange={(value) => handleInputChange('bio', value)}
                placeholder="Tell us about yourself"
                required
                error={errors.bio}
                rows={3}
              />
            </div>

            {/* Role-specific Information */}
            {user.role === 'student' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Academic Information</h3>
                
                <TextInput
                  label="School/University"
                  name="school"
                  value={(formData as StudentProfileData).school}
                  onChange={(value) => handleInputChange('school', value)}
                  placeholder="Enter your school or university"
                  required
                  error={errors.school}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextInput
                    label="Program"
                    name="program"
                    value={(formData as StudentProfileData).program}
                    onChange={(value) => handleInputChange('program', value)}
                    placeholder="e.g., Computer Science"
                    required
                    error={errors.program}
                  />

                  <SelectInput
                    label="Year of Study"
                    name="year_of_study"
                    value={(formData as StudentProfileData).year_of_study}
                    onChange={(value) => handleInputChange('year_of_study', value)}
                    required
                    error={errors.year_of_study}
                    options={[
                      { value: '', label: 'Select year' },
                      { value: '1st Year', label: '1st Year' },
                      { value: '2nd Year', label: '2nd Year' },
                      { value: '3rd Year', label: '3rd Year' },
                      { value: '4th Year', label: '4th Year' },
                      { value: 'Graduate', label: 'Graduate' },
                      { value: 'Postgraduate', label: 'Postgraduate' }
                    ]}
                  />
                </div>
              </div>
            )}

            {(user.role === 'mentor' || user.role === 'supervisor') && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Professional Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <TextInput
                    label="Department"
                    name="department"
                    value={(formData as MentorProfileData).department}
                    onChange={(value) => handleInputChange('department', value)}
                    placeholder="Enter your department"
                    required
                    error={errors.department}
                  />

                  <TextInput
                    label="Organization"
                    name="organization"
                    value={(formData as MentorProfileData).organization}
                    onChange={(value) => handleInputChange('organization', value)}
                    placeholder="Enter your organization"
                    required
                    error={errors.organization}
                  />
                </div>

                <TextInput
                  label="Expertise"
                  name="expertise"
                  value={(formData as MentorProfileData).expertise}
                  onChange={(value) => handleInputChange('expertise', value)}
                  placeholder="e.g., Software Development, Data Science"
                  required
                  error={errors.expertise}
                />

                <NumberInput
                  label="Years of Experience"
                  name="years_exp"
                  value={(formData as MentorProfileData).years_exp}
                  onChange={(value) => handleInputChange('years_exp', value)}
                  placeholder="Enter years of experience"
                  required
                  error={errors.years_exp}
                  min={1}
                />
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Saving...</span>
                  </div>
                ) : (
                  'Complete Profile'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
