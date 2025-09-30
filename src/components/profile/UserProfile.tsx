import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { User, Mail, Shield, Calendar, Edit3, Save, X, AlertCircle, CheckCircle, GraduationCap, Building, Award } from "lucide-react";
import { updateUserProfile, getUserProfile, ProfileUpdateData, StudentProfileData, MentorProfileData, SupervisorProfileData } from "../../lib/api/profile";
import styles from "../../styles/componentStyles/UserProfile.module.css";

export default function UserProfile() {
  const { user, token } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [profileData, setProfileData] = useState<any>(null);
  
  // Initialize form data based on user role
  const getInitialFormData = (): ProfileUpdateData => {
    const baseData = {
      first_name: "",
      last_name: "",
      phone: "",
      address: "",
      bio: "",
    };

    switch (user?.role) {
      case "student":
        return {
          ...baseData,
          school: "",
          program: "",
          year_of_study: "",
        } as StudentProfileData;
      case "mentor":
        return {
          ...baseData,
          department: "",
          organization: "",
          expertise: "",
          years_exp: 0,
        } as MentorProfileData;
      case "supervisor":
        return {
          ...baseData,
          department: "",
          organization: "",
          expertise: "",
          years_exp: 0,
        } as SupervisorProfileData;
      default:
        return baseData as StudentProfileData; // Default to student profile
    }
  };

  const [formData, setFormData] = useState<ProfileUpdateData>(() => getInitialFormData());

  // Load profile data on component mount
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      
      setIsLoadingProfile(true);
      try {
        const result = await getUserProfile(user.role);
        if (result.success && result.user) {
          setProfileData(result.user);
          // Populate form data with fetched profile
          const profile = result.user;
          setFormData(prev => ({
            ...prev,
            first_name: profile?.first_name || "",
            last_name: profile?.last_name || "",
            phone: profile?.phone || "",
            address: profile?.address || "",
            bio: profile?.bio || "",
            // Role-specific fields
            ...(user.role === "student" && {
              school: (profile as any)?.school || "",
              program: (profile as any)?.program || "",
              year_of_study: (profile as any)?.year_of_study || "",
            }),
            ...(user.role === "mentor" && {
              department: (profile as any)?.department || "",
              organization: (profile as any)?.organization || "",
              expertise: (profile as any)?.expertise || "",
              years_exp: (profile as any)?.years_exp || 0,
            }),
            ...(user.role === "supervisor" && {
              department: (profile as any)?.department || "",
              organization: (profile as any)?.organization || "",
              expertise: (profile as any)?.expertise || "",
              years_exp: (profile as any)?.years_exp || 0,
            })
          }));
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

    switch (user?.role) {
      case "student":
        return [
          ...baseFields,
          { name: 'school', label: 'School', type: 'text', icon: GraduationCap, placeholder: 'Enter your school' },
          { name: 'program', label: 'Program', type: 'text', icon: GraduationCap, placeholder: 'Enter your program' },
          { name: 'year_of_study', label: 'Year of Study', type: 'text', icon: Calendar, placeholder: 'e.g. 3rd Year' },
        ];
      case "mentor":
      case "supervisor":
        return [
          ...baseFields,
          { name: 'department', label: 'Department', type: 'text', icon: Building, placeholder: 'Enter your department' },
          { name: 'organization', label: 'Organization', type: 'text', icon: Building, placeholder: 'Enter your organization' },
          { name: 'expertise', label: 'Expertise', type: 'text', icon: Award, placeholder: 'e.g. Web Development, Data Science' },
          { name: 'years_exp', label: 'Years of Experience', type: 'number', icon: Award, placeholder: 'Enter years of experience' },
        ];
      default:
        return baseFields;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "admin": return "#dc2626"; // red
      case "supervisor": return "#7c3aed"; // purple
      case "mentor": return "#059669"; // green
      case "student": return "#2563eb"; // blue
      default: return "#6b7280"; // gray
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin": return <Shield className={styles.roleIcon} />;
      case "supervisor": return <User className={styles.roleIcon} />;
      case "mentor": return <User className={styles.roleIcon} />;
      case "student": return <User className={styles.roleIcon} />;
      default: return <User className={styles.roleIcon} />;
    }
  };

  if (!user) {
    return (
      <div className={styles.container}>
        <div className={styles.errorMessage}>
          <p>Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  if (isLoadingProfile) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingMessage}>
          <div className={styles.spinner}></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>User Profile</h1>
        <button
          className={styles.editButton}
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
        </button>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.type === 'success' ? (
            <CheckCircle size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className={styles.profileCard}>
        {/* Profile Header */}
        <div className={styles.profileHeader}>
          <div className={styles.avatarSection}>
            <div className={styles.avatar}>
              {(profileData?.username || user.username).charAt(0).toUpperCase()}
            </div>
            <div className={styles.userInfo}>
              <h2 className={styles.userName}>
                {profileData?.username || user.username}
              </h2>
              <div 
                className={styles.roleBadge}
                style={{ backgroundColor: getRoleColor(user.role) }}
              >
                {getRoleIcon(user.role)}
                <span className={styles.roleText}>{user.role}</span>
              </div>
              {profileData?.email && (
                <div className={styles.emailInfo}>
                  <Mail size={14} />
                  <span>{profileData.email}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className={styles.profileForm}>
          <div className={styles.formGrid}>
            {/* Dynamic form fields based on user role */}
            {getFormFields().map((field) => {
              const IconComponent = field.icon;
              return (
                <div key={field.name} className={styles.formGroup}>
                  <label className={styles.label}>
                    <IconComponent size={16} />
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name as keyof ProfileUpdateData] || ''}
                    onChange={handleInputChange}
                    className={styles.input}
                    disabled={!isEditing}
                    placeholder={field.placeholder}
                  />
                </div>
              );
            })}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>
              <User size={16} />
              Bio
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              className={styles.textarea}
              disabled={!isEditing}
              placeholder="Tell us about yourself..."
              rows={4}
            />
          </div>

          {isEditing && (
            <div className={styles.actionButtons}>
              <button
                className={styles.saveButton}
                onClick={handleSave}
                disabled={isLoading}
              >
                <Save size={16} />
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                className={styles.cancelButton}
                onClick={handleCancel}
                disabled={isLoading}
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
