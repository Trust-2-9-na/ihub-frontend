import React, { useState, useEffect } from "react";
import { useAuth } from '../../../context/AuthContext';
import { User, Mail, Shield, Calendar, Edit3, Save, X, AlertCircle, CheckCircle, GraduationCap, Building, Award } from "lucide-react";
import { updateUserProfile, getUserProfile, ProfileUpdateData, StudentProfileData, MentorProfileData, SupervisorProfileData } from "../../../lib/api/profile";
import { Buttons } from '../../buttons';
import { TextInput, EmailInput, NumberInput, TextAreaInput, PhoneInput } from '../../inputs';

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

  // Initialize form data based on user role
  const getInitialFormData = (): ProfileUpdateData => {
    console.log('getInitialFormData - user:', user);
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
        return baseData as StudentProfileData; // Default to student profile
    }
  };

  const [formData, setFormData] = useState<ProfileUpdateData>(() => getInitialFormData());

  // Debug: Log formData whenever it changes
  useEffect(() => {
    console.log('FormData changed:', formData);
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

  // Load profile data on component mount
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      setIsLoadingProfile(true);
      try {
        const result = await getUserProfile(user.role);
        console.log('Full API result:', result);
        if (result.success && result.user) {
          const profile = result.user;
          setProfileData(profile);
          console.log('Profile data from API:', profile);

          // Update form data with profile data
          const updatedFormData = getInitialFormData();
          Object.assign(updatedFormData, {
            first_name: profile.first_name || '',
            last_name: profile.last_name || '',
            phone: profile.phone || '',
            address: profile.address || '',
            bio: profile.bio || '',
            ...(user.role === 'student' && {
              school: profile.school || '',
              program: profile.program || '',
              year_of_study: profile.year_of_study || '',
            }),
            ...((user.role === 'mentor' || user.role === 'supervisor') && {
              department: profile.department || '',
              organization: profile.organization || '',
              expertise: profile.expertise || '',
              years_exp: profile.years_exp || 0,
            })
          });
          console.log('Updated form data:', updatedFormData);
          setFormData(updatedFormData);

          // Debug: Check form data after setting
          setTimeout(() => {
            console.log('Form data after setState:', formData);
          }, 100);
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        setMessage({ type: 'error', text: 'Failed to load profile data' });
      } finally {
        setIsLoadingProfile(false);
      }
    };

    loadProfile();
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'years_exp' ? parseInt(value) || 0 : value
    }));
  };

  const handleSave = async () => {
    if (!user) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const result = await updateUserProfile(user.id, formData, user.role);

      if (result.success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setIsEditing(false);
        // Update profile data with the response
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
    setFormData(getInitialFormData());
    setIsEditing(false);
  };

  // Role-specific form field configurations
  const getFormFields = () => {
    const baseFields = [
      { name: 'first_name', label: 'First Name', type: 'text', icon: User, placeholder: 'Enter your first name' },
      { name: 'last_name', label: 'Last Name', type: 'text', icon: User, placeholder: 'Enter your last name' },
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

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin": return "text-roles-admin";
      case "supervisor": return "text-roles-supervisor";
      case "mentor": return "text-roles-mentor";
      case "student": return "text-roles-student";
      default: return "text-text-tertiary";
    }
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
      <div className="">
        <div className="">
          <p>Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  if (isLoadingProfile) {
    return (
      <div className="">
        <div className="">
          <div className=""></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <div className="">
        <h1 className="">User Profile</h1>
        {editable && (
          <Buttons
            className=""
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



      <div className="">
        {/* Profile Header */}
        <div className="">
          <div className="">
            <div className="">
              {(profileData?.username || user.username).charAt(0).toUpperCase()}
            </div>

            <div className="">
              <h2 className="">
                {profileData?.username || user.username}
              </h2>

              <div
                className=""
                style={{ backgroundColor: getRoleColor(user.role) }}
              >
                {getRoleIcon(user.role)}
                <span className="">{user.role}</span>
              </div>

              {profileData?.email && (
                <div className="">
                  <Mail size={14} className="text-white" />
                  <span className="text-white">{profileData.email}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="">
          <div className="">
            {/* Dynamic form fields based on user role */}
            {getFormFields().map((field) => {
              const fieldValue = formData[field.name as keyof ProfileUpdateData] || '';
              console.log(`Field ${field.name}:`, fieldValue);

              const commonProps = {
                name: field.name,
                value: fieldValue,
                onChange: (value: any) => {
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
                      showControls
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

          {/* Message Display */}
          {message && (
            <div className={`p-4 rounded-lg ${message.type === 'success' ? 'bg-success/10 text-success border border-success/20' :
                message.type === 'error' ? 'bg-error/10 text-error border border-error/20' :
                  'bg-background-tertiary text-text-tertiary border border-border-secondary'
              }`}>
              {message.type === 'success' ? (
                <CheckCircle size={16} />
              ) : (
                <AlertCircle size={16} />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {isEditing && (
            <div className="">
              <Buttons
                className=""
                onClick={handleSave}
                disabled={isLoading}
              >
                <Save size={16} />
                {isLoading ? 'Saving...' : 'Save Changes'}
              </Buttons>
              <Buttons
                className=""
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
  );
}
