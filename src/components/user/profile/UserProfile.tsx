import React, { useState, useEffect } from "react";
import { useAuth } from '../../../context/AuthContext';
import { User, Mail, Shield, Calendar, Edit3, Save, X, AlertCircle, CheckCircle, GraduationCap, Building, Award, RefreshCw } from "lucide-react";
import { updateUserProfile, ProfileUpdateData, StudentProfileData, MentorProfileData, SupervisorProfileData, studentUserApi, mentorUserApi, supervisorUserApi, systemAdminUserApi } from "../../../lib/api/users";
import { Buttons } from '../../buttons';
import { TextInput, EmailInput, NumberInput, TextAreaInput, PhoneInput } from '../../inputs';
import { getRoleColor } from '../../../styles/components/theme/colors';
import { normalizeAvatarUrl, normalizeProfileAvatar } from '../../../lib/utils/avatarUtils';

interface UserProfileProps {
  userId?: string;
  onProfileUpdate?: (profile: any) => void;
  editable?: boolean;
}

export function UserProfile({
  userId,
  onProfileUpdate,
  editable = true
}: UserProfileProps) {
  const { user, token } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [profileData, setProfileData] = useState<any>(null);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  // Helper function to get user_id from user object
  // This is a temporary solution until the backend provides user_id in auth response
  const getUserDatabaseId = (user: any): string => {
    // If we have user_id from the backend, use it
    if (user.user_id && typeof user.user_id === 'number') {
      return user.user_id.toString();
    }

    // Temporary mapping based on your database
    // This should be replaced with proper backend integration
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

  // Initialize form data based on user role
  const getInitialFormData = (): ProfileUpdateData => {
    console.log('getInitialFormData - user:', user);
    console.log('getInitialFormData - user profile fields:', {
      first_name: user?.first_name,
      last_name: user?.last_name,
      email: user?.email,
      phone: user?.phone,
      address: user?.address,
      bio: user?.bio,
      school: user?.school,
      program: user?.program,
      year_of_study: user?.year_of_study,
      department: user?.department,
      organization: user?.organization,
      expertise: user?.expertise,
      years_exp: user?.years_exp
    });

    const baseData = {
      first_name: user?.first_name || "",
      last_name: user?.last_name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      address: user?.address || "",
      bio: user?.bio || "",
      avatar: user?.image || "",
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
        return baseData as StudentProfileData; // Default to student profile
    }
  };

  const [formData, setFormData] = useState<ProfileUpdateData>(() => getInitialFormData());

  // Debug: Log formData whenever it changes
  useEffect(() => {
    console.log('🔄 FormData changed:', formData);
    console.log('🔄 FormData keys:', Object.keys(formData));
    console.log('🔄 FormData values:', Object.values(formData));
  }, [formData]);

  // Update form data when user data changes
  useEffect(() => {
    if (user) {
      console.log('User data from AuthContext:', user);
      const initialData = getInitialFormData();
      console.log('Initial form data:', initialData);
      setFormData(initialData);
    }
  }, [user]);

  // Function to fetch profile data using role-specific APIs
  const fetchProfileData = async (showLoading = true) => {
    console.log('🚀 fetchProfileData called with showLoading:', showLoading);
    console.log('🚀 Current user:', user);
    
    if (!user) {
      console.log('❌ No user found, returning early from fetchProfileData');
      return;
    }

    if (showLoading) {
      setIsLoadingProfile(true);
    }

    try {
      console.log('🔄 Fetching profile data from backend for role:', user.role);

      let response;
      
      // Use role-specific API calls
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
      console.log('📡 Response data:', response.data);
      console.log('📡 Response user:', response.user);

      if (response.success) {
        // Handle the API response structure
        let profileData: any;
        
        console.log('🔍 Response data structure:', response.data);
        
        if (response.data) {
          console.log('🔍 Response data keys:', Object.keys(response.data));
          console.log('🔍 Response data values:', Object.values(response.data));
        } else {
          console.log('🔍 Response data is null/undefined');
        }
        
        // Parse the response data based on the actual structure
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

        // Normalize avatar URLs in profile data
        const normalizedProfileData = normalizeProfileAvatar(profileData);
        
        setProfileData(normalizedProfileData);
        setLastRefreshTime(new Date());

        // Update form data with live data
        let updatedFormData: ProfileUpdateData;

        console.log('🔄 Updating form data with profile data:', profileData);

        if (user.role === 'student') {
          updatedFormData = {
            first_name: profileData.first_name || '',
            last_name: profileData.last_name || '',
            email: profileData.email || '',
            phone: profileData.phone || '',
            address: profileData.address || '',
            bio: profileData.bio || '',
            avatar: profileData.avatar_url || '',
            school: profileData.student?.school || '',
            program: profileData.student?.program || '',
            year_of_study: profileData.student?.year_of_study || '',
          } as StudentProfileData;
          
          console.log('📝 Student form data updated:', updatedFormData);
        } else if (user.role === 'mentor') {
          updatedFormData = {
            first_name: profileData.first_name || '',
            last_name: profileData.last_name || '',
            email: profileData.email || '',
            phone: profileData.phone || '',
            address: profileData.address || '',
            bio: profileData.bio || '',
            avatar: profileData.avatar_url || '',
            department: profileData.mentor?.department || '',
            organization: profileData.mentor?.organization || '',
            expertise: profileData.mentor?.expertise || '',
            years_exp: profileData.mentor?.years_exp || 0,
          } as MentorProfileData;
          
          console.log('📝 Mentor form data updated:', updatedFormData);
        } else if (user.role === 'supervisor') {
          updatedFormData = {
            first_name: profileData.first_name || '',
            last_name: profileData.last_name || '',
            email: profileData.email || '',
            phone: profileData.phone || '',
            address: profileData.address || '',
            bio: profileData.bio || '',
            avatar: profileData.avatar_url || '',
            department: profileData.supervisor?.department || '',
            organization: profileData.supervisor?.organization || '',
            expertise: profileData.supervisor?.expertise || '',
            years_exp: profileData.supervisor?.years_exp || 0,
          } as SupervisorProfileData;
          
          console.log('📝 Supervisor form data updated:', updatedFormData);
        } else {
          // Default to student profile for admin users
          updatedFormData = {
            first_name: profileData.first_name || '',
            last_name: profileData.last_name || '',
            email: profileData.email || '',
            phone: profileData.phone || '',
            address: profileData.address || '',
            bio: profileData.bio || '',
            avatar: profileData.avatar_url || '',
            school: profileData.student?.school || '',
            program: profileData.student?.program || '',
            year_of_study: profileData.student?.year_of_study || '',
          } as StudentProfileData;
          
          console.log('📝 Default (admin) form data updated:', updatedFormData);
        }

        console.log('📝 Updated form data with live data:', updatedFormData);
        
        // Force a complete state update
        setFormData({ ...updatedFormData });

        // Clear any previous error messages
        setMessage(null);
      } else {
        console.error('❌ Failed to fetch profile data:', response);
        console.error('❌ Response success:', response.success);
        console.error('❌ Response message:', response.message);
        console.error('❌ Response data:', response.data);
        setMessage({
          type: 'error',
          text: `Failed to load profile: ${response.message || 'Unknown error'}`
        });
      }
    } catch (error) {
      console.error('❌ Error fetching profile data:', error);
      setMessage({
        type: 'error',
        text: 'Failed to load profile data from server'
      });
    } finally {
      setIsLoadingProfile(false);
    }
  };

  // Manual refresh function
  const handleManualRefresh = () => {
    if (!isEditing) {
      fetchProfileData(false);
    } else {
      console.log('⚠️ Manual refresh blocked - user is currently editing');
    }
  };

  // Load profile data on component mount
  useEffect(() => {
    console.log('🔄 useEffect triggered for fetchProfileData, user:', user);
    if (user && !isEditing) {
      console.log('✅ User exists and not editing, calling fetchProfileData');
      fetchProfileData(true);
    } else {
      console.log('❌ No user found or currently editing, skipping fetchProfileData');
    }
  }, [user, isEditing]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'years_exp' ? parseInt(value) || 0 : value
    }));
  };

  // Handle avatar file changes
  const handleAvatarChange = (file: File | null) => {
    setAvatarFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setAvatarPreview(result);
        setFormData(prev => ({
          ...prev,
          avatar: result
        }));
      };
      reader.readAsDataURL(file);
    } else {
      setAvatarPreview(null);
      setFormData(prev => ({
        ...prev,
        avatar: ''
      }));
    }
  };

  // Get current avatar source for display
  const getCurrentAvatarSrc = (): string | null => {
    if (avatarPreview) return avatarPreview;
    
    // Normalize avatar URLs from profile data and user data
    const avatarUrl = profileData?.avatar_url || profileData?.image || user?.image;
    if (avatarUrl) {
      return normalizeAvatarUrl(avatarUrl);
    }
    
    // Check formData (but it might be a base64 string, so check first)
    if (formData.avatar) {
      // If it's already a data URL or full URL, return as-is
      if (formData.avatar.startsWith('data:') || formData.avatar.startsWith('http')) {
        return formData.avatar;
      }
      // Otherwise normalize it
      return normalizeAvatarUrl(formData.avatar);
    }
    
    return null;
  };

  const handleSave = async () => {
    if (!user) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const userIdToUse = getUserDatabaseId(user);
      // Pass avatarFile to the update function when a file is selected
      const result = await updateUserProfile(userIdToUse, formData, user.role, avatarFile);

      if (result.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setIsEditing(false);

        // Clear avatar preview and file after successful save
        setAvatarFile(null);
        setAvatarPreview(null);

        // Update profile data with the response without refreshing from backend
        if (result.user) {
          setProfileData(result.user);
          onProfileUpdate?.(result.user);
        }

        // Clear message after 3 seconds
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to update profile' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An unexpected error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form data to the original profile data from API
    if (profileData) {
      const resetFormData = getInitialFormData();
      Object.assign(resetFormData, {
        first_name: profileData.first_name || '',
        last_name: profileData.last_name || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        address: profileData.address || '',
        bio: profileData.bio || '',
        avatar: profileData.avatar_url || '',
        ...(user?.role === 'student' && {
          school: profileData.student?.school || '',
          program: profileData.student?.program || '',
          year_of_study: profileData.student?.year_of_study || '',
        }),
        ...((user?.role === 'mentor' || user?.role === 'supervisor') && {
          department: profileData.mentor?.department || profileData.supervisor?.department || '',
          organization: profileData.mentor?.organization || profileData.supervisor?.organization || '',
          expertise: profileData.mentor?.expertise || profileData.supervisor?.expertise || '',
          years_exp: profileData.mentor?.years_exp || profileData.supervisor?.years_exp || 0,
        })
      });
      setFormData(resetFormData);
    } else {
      setFormData(getInitialFormData());
    }
    setIsEditing(false);
  };

  // Role-specific form field configurations
  const getFormFields = () => {
    const baseFields = [
      { name: 'first_name', label: 'First Name', type: 'text', icon: User, placeholder: 'Enter your first name' },
      { name: 'last_name', label: 'Last Name', type: 'text', icon: User, placeholder: 'Enter your last name' },
      { name: 'email', label: 'Email', type: 'email', icon: Mail, placeholder: 'Enter your email address' },
      { name: 'phone', label: 'Phone', type: 'tel', icon: User, placeholder: 'Enter your phone number' },
      { name: 'address', label: 'Address', type: 'text', icon: User, placeholder: 'Enter your address' },
    ];

    console.log('User role:', user?.role);

    let fields;
    switch (user?.role) {
      case "student":
        fields = [
          ...baseFields,
          { name: 'school', label: 'School', type: 'text', icon: GraduationCap, placeholder: 'Enter your school' },
          { name: 'program', label: 'Program', type: 'text', icon: GraduationCap, placeholder: 'Enter your program' },
          { name: 'year_of_study', label: 'Year of Study', type: 'text', icon: Calendar, placeholder: 'e.g. 3rd Year' },
        ];
        break;
      case "mentor":
      case "supervisor":
        fields = [
          ...baseFields,
          { name: 'department', label: 'Department', type: 'text', icon: Building, placeholder: 'Enter your department' },
          { name: 'organization', label: 'Organization', type: 'text', icon: Building, placeholder: 'Enter your organization' },
          { name: 'expertise', label: 'Expertise', type: 'text', icon: Award, placeholder: 'e.g. Web Development, Data Science' },
          { name: 'years_exp', label: 'Years of Experience', type: 'number', icon: Award, placeholder: 'Enter years of experience' },
        ];
        break;
      default:
        fields = baseFields;
    }

    console.log('Form fields for role', user?.role, ':', fields);
    return fields;
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin": return <Shield className="w-5 h-5" />;
      case "supervisor": return <User className="w-5 h-5" />;
      case "mentor": return <User className="w-5 h-5" />;
      case "student": return <User className="w-5 h-5" />;
      default: return <User className="w-5 h-5" />;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background-secondary flex items-center justify-center">
        <div className="max-w-md w-full mx-auto p-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary-700" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">Authentication Required</h2>
            <p className="text-text-secondary">Please log in to view your profile.</p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoadingProfile) {
    return (
      <div className="min-h-screen bg-background-secondary flex items-center justify-center">
        <div className="max-w-md w-full mx-auto p-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center animate-pulse">
              <User className="w-8 h-8 text-primary-700" />
            </div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">Loading Profile</h2>
            <p className="text-text-secondary">Please wait while we fetch your profile data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-secondary">
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">User Profile</h1>
            <p className="text-text-secondary">Manage your personal information and preferences</p>
            {lastRefreshTime && (
              <p className="text-xs text-text-tertiary mt-1">
                Last updated: {lastRefreshTime.toLocaleTimeString()}
              </p>
            )}
          </div>
          <div className="flex gap-3">
            {/* Refresh Button */}
            <Buttons
              variant="outlined"
              color="default"
              size="medium"
              onClick={handleManualRefresh}
              disabled={isLoading || isEditing}
            >
              <RefreshCw size={16} />
              {isEditing ? 'Refresh (Disabled while editing)' : 'Refresh'}
            </Buttons>
            {editable && (
              <Buttons
                variant="outlined"
                color="default"
                size="medium"
                onClick={() => setIsEditing(!isEditing)}
                disabled={isLoading}
              >
                {isEditing ? (
                  <>
                    <X size={16} />
                    Cancel
                  </>
                ) : (
                  <>
                    <Edit3 size={16} />
                    Edit Profile
                  </>
                )}
              </Buttons>
            )}
          </div>
        </div>

        {/* Combined Profile Card */}
        <div className="bg-white rounded-xl shadow-soft border border-border-primary overflow-hidden">
          {/* Profile Header Section */}
          <div className="bg-gradient-to-br from-[#0C1E74] to-[#0C1E74] p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative z-10 text-center">
              {/* Avatar */}
              <div className="flex items-center justify-center mb-6">
                <div className="relative w-24 h-24 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow-medium overflow-hidden group">
                  {getCurrentAvatarSrc() ? (
                    <img
                      src={getCurrentAvatarSrc()!}
                      alt="Profile avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-white">
                      {(profileData?.username || user.username).charAt(0).toUpperCase()}
                    </span>
                  )}

                  {/* Edit overlay */}
                  {isEditing && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="text-center text-white">
                        <Edit3 size={20} className="mx-auto mb-1" />
                        <span className="text-xs">Click to change</span>
                      </div>
                    </div>
                  )}

                  {/* Hidden file input */}
                  {isEditing && (
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleAvatarChange(file);
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  )}
                </div>
              </div>

              {/* User Info */}
              <div className="space-y-3">
                <h2 className="text-2xl font-bold mb-2 text-white">
                  {profileData?.username || user.username}
                </h2>

                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium text-white bg-white/20 backdrop-blur-sm"
                  style={{ backgroundColor: `${getRoleColor(user.role)}80` }}
                >
                  {getRoleIcon(user.role)}
                  <span className="capitalize">{user.role}</span>
                </div>

                {profileData?.email && (
                  <div className="flex items-center justify-center gap-2 text-white/90">
                    <Mail size={16} />
                    <span className="text-sm">{profileData.email}</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full"></div>
            <div className="absolute -bottom-2 -left-2 w-16 h-16 bg-white/5 rounded-full"></div>
          </div>

          {/* Profile Form Section */}
          <div className="p-6">
            <div className="space-y-6">

              {/* Dynamic form fields based on user role */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {getFormFields().map((field) => {
                  const fieldValue = formData[field.name as keyof ProfileUpdateData] || '';
                  console.log(`🔍 Field ${field.name} rendering:`, {
                    fieldValue,
                    formDataValue: formData[field.name as keyof ProfileUpdateData],
                    userValue: user?.[field.name as keyof typeof user],
                    profileDataValue: profileData?.[field.name as keyof typeof profileData],
                    fullFormData: formData,
                    fullProfileData: profileData
                  });

                  const commonProps = {
                    name: field.name,
                    value: fieldValue,
                    onChange: (value: string | number) => {
                      const mockEvent = { target: { name: field.name, value } } as React.ChangeEvent<HTMLInputElement>;
                      handleInputChange(mockEvent);
                    },
                    disabled: !isEditing,
                    placeholder: field.placeholder,
                    className: "w-full"
                  };

                  switch (field.type) {
                    case 'email':
                      return (
                        <EmailInput
                          key={field.name}
                          label={field.label}
                          {...commonProps}
                          validateOnBlur
                        />
                      );
                    case 'number':
                      return (
                        <NumberInput
                          key={field.name}
                          label={field.label}
                          {...commonProps}
                          value={Number(fieldValue) || 0}
                          min={0}
                        />
                      );
                    case 'tel':
                      return (
                        <PhoneInput
                          key={field.name}
                          label={field.label}
                          name={field.name}
                          value={String(fieldValue)}
                          onChange={(value: string) => {
                            const mockEvent = { target: { name: field.name, value } } as React.ChangeEvent<HTMLInputElement>;
                            handleInputChange(mockEvent);
                          }}
                          disabled={!isEditing}
                          placeholder={field.placeholder}
                          className="w-full"
                          countryCode="+1"
                          showCountryCode
                          allowCountrySelection
                          validateOnBlur
                        />
                      );
                    default:
                      return (
                        <TextInput
                          key={field.name}
                          label={field.label}
                          {...commonProps}
                        />
                      );
                  }
                })}
              </div>

              {/* Bio Section */}
              <div className="space-y-2">
                <TextAreaInput
                  label="Bio"
                  name="bio"
                  value={formData.bio || ''}
                  onChange={(value) => {
                    const mockEvent = { target: { name: 'bio', value } } as React.ChangeEvent<HTMLTextAreaElement>;
                    handleInputChange(mockEvent);
                  }}
                  disabled={!isEditing}
                  placeholder="Tell us about yourself..."
                  rows={4}
                  className="w-full"
                />
              </div>

              {/* Message Display */}
              {message && (
                <div className={`flex items-center gap-3 p-4 rounded-lg border transition-all duration-300 ${message.type === 'success'
                    ? 'bg-green-50 text-green-800 border-green-200'
                    : message.type === 'error'
                      ? 'bg-red-50 text-red-800 border-red-200'
                      : 'bg-blue-50 text-blue-800 border-blue-200'
                  }`}>
                  {message.type === 'success' ? (
                    <CheckCircle size={20} className="text-green-600" />
                  ) : (
                    <AlertCircle size={20} className="text-red-600" />
                  )}
                  <span className="font-medium">{message.text}</span>
                </div>
              )}

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-border-primary">
                  <Buttons
                    variant="contained"
                    color="add"
                    size="medium"
                    className="flex-1 sm:flex-none"
                    onClick={handleSave}
                    disabled={isLoading}
                  >
                    <Save size={16} />
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Buttons>
                  <Buttons
                    variant="outlined"
                    color="default"
                    size="medium"
                    className="flex-1 sm:flex-none"
                    onClick={handleCancel}
                    disabled={isLoading}
                  >
                    <X size={16} />
                    Cancel
                  </Buttons>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
