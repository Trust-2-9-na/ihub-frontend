"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { User } from '../../context/AuthContext';
import { updateUserProfile, ProfileUpdateData, StudentProfileData, MentorProfileData, SupervisorProfileData, studentUserApi, mentorUserApi, supervisorUserApi, systemAdminUserApi } from '../../lib/api/users';
import { TextInput, TextAreaInput, NumberInput, SelectInput } from '../inputs';
import { Buttons } from '../buttons';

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
  // Helper function to get user_id from user object (same as UserProfile)
  const getUserDatabaseId = (user: any): string => {
    // If we have user_id from the backend, use it
    if (user.user_id && typeof user.user_id === 'number') {
      return user.user_id.toString();
    }

    // Temporary mapping based on your database
    const uuidToIdMap: { [key: string]: string } = {
      'dd49567b-3041-4792-9168-5637d23518bd': '1', // sysadmin@domain.com
      '597a6bb5-692e-4b43-97a3-6fbd0217a802': '2', // tnachokwe@gmail.com
      '64fcb3e9-aea6-41aa-95c7-ee036a6ebfaa': '3', // phali@gmail.com
    };

    const mappedId = uuidToIdMap[user.id];
    if (mappedId) {
      console.log('🗺️ Using mapped user_id:', mappedId, 'for UUID:', user.id);
      return mappedId;
    }

    // Fallback to UUID if no mapping exists
    console.warn('⚠️ No mapping found for UUID:', user.id, 'using UUID as fallback');
    return user.id;
  };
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
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dataLoaded, setDataLoaded] = useState(false);

  const fetchCompleteProfileData = useCallback(async () => {
    if (!user?.id || !user?.role) return;

    setDataLoaded(false); // Reset data loaded flag when fetching starts

    // Helper function to safely extract string values
    const safeString = (value: any): string => {
      if (value === null || value === undefined) return '';
      const str = String(value).trim();
      return str === 'null' || str === 'undefined' ? '' : str;
    };

    // Helper function to safely extract number values
    const safeNumber = (value: any, defaultValue: number = 0): number => {
      if (value === null || value === undefined) return defaultValue;
      const num = Number(value);
      return isNaN(num) ? defaultValue : num;
    };

    setIsFetchingProfile(true);
    setErrors({}); // Clear any previous errors
    setMessage(null); // Clear any previous messages
    try {
      console.log('🔍 Fetching profile data for:', { userId: user.id, role: user.role });
      
      let response;
      
      // Use role-specific API calls (same as UserProfile)
      switch (user.role) {
        case 'student':
          response = await studentUserApi.getProfile();
          break;
        case 'mentor':
          response = await mentorUserApi.getProfile();
          break;
        case 'supervisor':
          response = await supervisorUserApi.getProfile();
          break;
        case 'admin':
          const userIdToUse = getUserDatabaseId(user);
          response = await systemAdminUserApi.getProfile(userIdToUse);
          break;
        default:
          throw new Error(`Unsupported user role: ${user.role}`);
      }

      console.log('📡 API call completed, response:', response);
      console.log('📡 Response success:', response.success);
      console.log('📡 Response status_code:', (response as any).status_code);
      console.log('📡 Response data:', response.data);
      console.log('📡 Response user:', response.user);

      // Check for success - either response.success or status_code 200
      const isSuccess = response.success || (response as any).status_code === 200;
      console.log('📡 Is success:', isSuccess);

      if (isSuccess) {
        // Handle the API response structure (same as UserProfile)
        let profileData: any;
        
        console.log('🔍 Response data structure:', response.data);
        
        if (response.data) {
          console.log('🔍 Response data keys:', Object.keys(response.data));
          console.log('🔍 Response data values:', Object.values(response.data));
        } else {
          console.log('🔍 Response data is null/undefined');
        }
        
        // Parse the response data based on the actual structure (same as UserProfile)
        if (response.data && (response.data as any).profiles && Array.isArray((response.data as any).profiles) && (response.data as any).profiles.length > 0) {
          // New API response format with profiles array
          profileData = (response.data as any).profiles[0];
          console.log('📊 Parsed profile data from profiles array:', profileData);
        } else if (response.data && response.data.profile) {
          // Alternative API response format with single profile
          profileData = response.data.profile;
          console.log('📊 Parsed profile data from profile object:', profileData);
        } else if (response.data && (response.data as any).data && (response.data as any).data.profiles && Array.isArray((response.data as any).data.profiles) && (response.data as any).data.profiles.length > 0) {
          // API response format with nested data object containing profiles array
          profileData = (response.data as any).data.profiles[0];
          console.log('📊 Parsed profile data from nested profiles array:', profileData);
        } else if (response.user) {
          // Fallback to user object
          profileData = response.user;
          console.log('📊 Parsed profile data from user object:', profileData);
        } else if (response.data) {
          // Try using the data object directly
          profileData = response.data;
          console.log('📊 Using response.data directly as profile data:', profileData);
        } else {
          console.error('❌ No valid profile data found in response');
          console.error('❌ Full response object:', JSON.stringify(response, null, 2));
          throw new Error('No valid profile data found in response');
        }

        console.log('✅ Profile data received:', profileData);
        console.log('✅ Profile data keys:', Object.keys(profileData || {}));
        console.log('✅ Profile data.mentor:', profileData?.mentor);
        console.log('✅ Profile data.mentor keys:', profileData?.mentor ? Object.keys(profileData.mentor) : 'no mentor object');

        // Update form data with live data (same structure as UserProfile)
        let updatedFormData: ProfileUpdateData;

        console.log('🔄 Updating form data with profile data:', profileData);

        if (user.role === 'student') {
          updatedFormData = {
            first_name: safeString(profileData.first_name),
            last_name: safeString(profileData.last_name),
            email: safeString(profileData.email),
            phone: safeString(profileData.phone),
            address: safeString(profileData.address),
            bio: safeString(profileData.bio),
            school: safeString(profileData.student?.school || profileData.school),
            program: safeString(profileData.student?.program || profileData.program),
            year_of_study: safeString(profileData.student?.year_of_study || profileData.year_of_study),
          } as StudentProfileData;
          
          console.log('📝 Student form data updated:', updatedFormData);
        } else if (user.role === 'mentor') {
          // Extract mentor-specific data
          const mentorInfo = profileData.mentor || {};
          console.log('🔍 Mentor info extracted:', mentorInfo);
          console.log('🔍 profileData.first_name raw:', profileData.first_name);
          console.log('🔍 profileData.last_name raw:', profileData.last_name);
          console.log('🔍 profileData.email raw:', profileData.email);
          console.log('🔍 mentorInfo.organization raw:', mentorInfo.organization);
          
          const extractedFirstName = safeString(profileData.first_name);
          const extractedLastName = safeString(profileData.last_name);
          const extractedEmail = safeString(profileData.email);
          const extractedPhone = safeString(profileData.phone);
          const extractedAddress = safeString(profileData.address);
          const extractedBio = safeString(profileData.bio);
          const extractedDepartment = safeString(mentorInfo.department || profileData.department);
          const extractedOrganization = safeString(mentorInfo.organization || profileData.organization);
          const extractedExpertise = safeString(mentorInfo.expertise || profileData.expertise);
          const extractedYearsExp = safeNumber(mentorInfo.years_exp ?? profileData.years_exp, 0);
          
          console.log('🔍 Extracted values:', {
            first_name: extractedFirstName,
            last_name: extractedLastName,
            email: extractedEmail,
            phone: extractedPhone,
            address: extractedAddress,
            bio: extractedBio,
            department: extractedDepartment,
            organization: extractedOrganization,
            expertise: extractedExpertise,
            years_exp: extractedYearsExp,
          });
          
          updatedFormData = {
            first_name: extractedFirstName,
            last_name: extractedLastName,
            email: extractedEmail,
            phone: extractedPhone,
            address: extractedAddress,
            bio: extractedBio,
            department: extractedDepartment,
            organization: extractedOrganization,
            expertise: extractedExpertise,
            years_exp: extractedYearsExp,
          } as MentorProfileData;
          
          console.log('📝 Mentor form data updated:', updatedFormData);
          console.log('📝 First name:', updatedFormData.first_name);
          console.log('📝 Last name:', updatedFormData.last_name);
          console.log('📝 Organization:', updatedFormData.organization);
          console.log('📝 Department:', updatedFormData.department);
          console.log('📝 Expertise:', updatedFormData.expertise);
          console.log('📝 Years exp:', updatedFormData.years_exp);
        } else if (user.role === 'supervisor') {
          updatedFormData = {
            first_name: safeString(profileData.first_name),
            last_name: safeString(profileData.last_name),
            email: safeString(profileData.email),
            phone: safeString(profileData.phone),
            address: safeString(profileData.address),
            bio: safeString(profileData.bio),
            department: safeString(profileData.supervisor?.department || profileData.department),
            organization: safeString(profileData.supervisor?.organization || profileData.organization),
            expertise: safeString(profileData.supervisor?.expertise || profileData.expertise),
            years_exp: safeNumber(profileData.supervisor?.years_exp || profileData.years_exp, 0),
          } as SupervisorProfileData;
          
          console.log('📝 Supervisor form data updated:', updatedFormData);
        } else {
          // Default to student profile for admin users
          updatedFormData = {
            first_name: safeString(profileData.first_name),
            last_name: safeString(profileData.last_name),
            email: safeString(profileData.email),
            phone: safeString(profileData.phone),
            address: safeString(profileData.address),
            bio: safeString(profileData.bio),
            school: safeString(profileData.student?.school || profileData.school),
            program: safeString(profileData.student?.program || profileData.program),
            year_of_study: safeString(profileData.student?.year_of_study || profileData.year_of_study),
          } as StudentProfileData;
          
          console.log('📝 Default (admin) form data updated:', updatedFormData);
        }

        console.log('📝 Updated form data with live data:', updatedFormData);
        console.log('📝 About to set form data with:', JSON.stringify(updatedFormData, null, 2));
        
        // Force a complete state update - completely replace formData with fetched data
        // Create a new object to ensure React detects the change
        setFormData({ ...updatedFormData });
        setDataLoaded(true); // Mark data as loaded to force form re-render
        
        console.log('✅ Form data has been set, formData state will update on next render');
      } else {
        console.error('❌ Failed to fetch profile data:', response);
        console.error('❌ Response success:', response.success);
        console.error('❌ Response message:', response.message);
        console.error('❌ Response data:', response.data);
        
        // Fallback: Update form with existing user data if API fails
        const fallbackData = {
          first_name: user?.first_name || "",
          last_name: user?.last_name || "",
          phone: user?.phone || "",
          address: user?.address || "",
          bio: user?.bio || "",
          ...(user?.role === "student" && {
            school: user?.school || "",
            program: user?.program || "",
            year_of_study: user?.year_of_study || "",
          }),
          ...(user?.role === "mentor" && {
            department: user?.department || "",
            organization: user?.organization || "",
            expertise: user?.expertise || "",
            years_exp: user?.years_exp || 0,
          }),
          ...(user?.role === "supervisor" && {
            department: user?.department || "",
            organization: user?.organization || "",
            expertise: user?.expertise || "",
            years_exp: user?.years_exp || 0,
          }),
        };
        
        console.log('🔄 Using fallback data:', fallbackData);
        setFormData(fallbackData as ProfileUpdateData);
        setDataLoaded(true); // Mark data as loaded even with fallback
      }
    } catch (error) {
      console.error('❌ Error fetching profile data:', error);
      
      // Fallback: Update form with existing user data if fetch fails
      const fallbackData = {
        first_name: user?.first_name || "",
        last_name: user?.last_name || "",
        phone: user?.phone || "",
        address: user?.address || "",
        bio: user?.bio || "",
        ...(user?.role === "student" && {
          school: user?.school || "",
          program: user?.program || "",
          year_of_study: user?.year_of_study || "",
        }),
        ...(user?.role === "mentor" && {
          department: user?.department || "",
          organization: user?.organization || "",
          expertise: user?.expertise || "",
          years_exp: user?.years_exp || 0,
        }),
        ...(user?.role === "supervisor" && {
          department: user?.department || "",
          organization: user?.organization || "",
          expertise: user?.expertise || "",
          years_exp: user?.years_exp || 0,
        }),
      };
      
      console.log('🔄 Using fallback data after error:', fallbackData);
      setFormData(fallbackData as ProfileUpdateData);
      setDataLoaded(true); // Mark data as loaded even with fallback
    } finally {
      setIsFetchingProfile(false);
    }
  }, [user?.id, user?.role]);

  // Fetch complete profile data from backend when modal opens
  useEffect(() => {
    if (isOpen && user?.id && user?.role) {
      console.log('🚀 Modal opened, current user data:', user);
      fetchCompleteProfileData();
    }
  }, [isOpen, user?.id, user?.role, fetchCompleteProfileData]);

  // Debug: Log formData changes
  useEffect(() => {
    console.log('📋 Form data updated:', formData);
  }, [formData]);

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
                <p className="text-sm text-gray-600">
                  {isFetchingProfile ? 'Loading your profile information...' : 'Please fill in all required information to access the dashboard'}
                </p>
              </div>
            </div>
            <Buttons
              variant="text"
              color="default"
              onClick={onClose}
              disabled={isLoading || isFetchingProfile}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Buttons>
          </div>

          {/* Loading State */}
          {isFetchingProfile && (
            <div className="flex items-center justify-center py-8">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="text-gray-600">Loading your profile information...</span>
              </div>
            </div>
          )}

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

          {/* Form - Only show when not fetching profile data */}
          {!isFetchingProfile && (
            <form 
              key={`profile-form-${user.role}-${dataLoaded ? 'loaded' : 'not-loaded'}`}
              onSubmit={handleSubmit} 
              className="space-y-6"
            >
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

                  <TextInput
                    label="Year of Study"
                    name="year_of_study"
                    value={(formData as StudentProfileData).year_of_study}
                    onChange={(value) => handleInputChange('year_of_study', value)}
                    placeholder="e.g., 1st Year, 2nd Year, Graduate"
                    required
                    error={errors.year_of_study}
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
              <Buttons
                type="button"
                variant="outlined"
                color="default"
                onClick={onClose}
                disabled={isLoading}
              >
                Cancel
              </Buttons>
              <Buttons
                type="submit"
                variant="contained"
                color="add"
                loading={isLoading}
              >
                Complete Profile
              </Buttons>
            </div>
          </form>
          )}
        </div>
      </div>
    </div>
  );
}
