"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User } from '../../context/AuthContext';
import { isProfileComplete } from '../../lib/utils/profileCompletion';
import ProfileCompletionModal from '../modals/ProfileCompletionModal';
import { studentUserApi, mentorUserApi, supervisorUserApi, systemAdminUserApi } from '../../lib/api/users';

interface ProfileCompletionGuardProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export default function ProfileCompletionGuard({ 
  children, 
  redirectTo 
}: ProfileCompletionGuardProps) {
  const { user, isLoading, logout } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [freshUserData, setFreshUserData] = useState<User | null>(null);

  // Helper function to get user_id from user object (same as ProfileCompletionModal)
  const getUserDatabaseId = (user: User): string => {
    if (user.user_id && typeof user.user_id === 'number') {
      return user.user_id.toString();
    }

    const uuidToIdMap: { [key: string]: string } = {
      'dd49567b-3041-4792-9168-5637d23518bd': '1', // sysadmin@domain.com
      '597a6bb5-692e-4b43-97a3-6fbd0217a802': '2', // tnachokwe@gmail.com
      '64fcb3e9-aea6-41aa-95c7-ee036a6ebfaa': '3', // phali@gmail.com
    };

    const mappedId = uuidToIdMap[user.id];
    if (mappedId) {
      return mappedId;
    }

    return user.id;
  };

  // Function to fetch fresh profile data
  const fetchFreshProfileData = async () => {
    if (!user) return null;

    try {
      console.log('🔍 ProfileCompletionGuard: Fetching fresh profile data for:', { userId: user.id, role: user.role });
      
      let response;
      
      // Use role-specific API calls (same as ProfileCompletionModal)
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
          console.warn('⚠️ Unsupported user role for profile check:', user.role);
          return user; // Return original user data
      }

      console.log('📡 ProfileCompletionGuard: API response:', response);

      if (response.success) {
        // Parse the response data (same logic as ProfileCompletionModal)
        let profileData: User | null = null;
        
        // Type guard helper to check if data has profiles array
        const hasProfiles = (data: unknown): data is { profiles: User[] } => {
          return typeof data === 'object' && data !== null && 'profiles' in data && Array.isArray((data as { profiles: unknown[] }).profiles);
        };
        
        // Type guard helper to check if data has nested data.profiles
        const hasNestedProfiles = (data: unknown): data is { data: { profiles: User[] } } => {
          return typeof data === 'object' && data !== null && 'data' in data 
            && typeof (data as { data: unknown }).data === 'object' 
            && (data as { data: unknown }).data !== null
            && 'profiles' in ((data as { data: { profiles: unknown[] } }).data)
            && Array.isArray(((data as { data: { profiles: unknown[] } }).data).profiles);
        };
        
        if (response.data && hasProfiles(response.data) && response.data.profiles.length > 0) {
          profileData = response.data.profiles[0];
        } else if (response.data && 'profile' in response.data && response.data.profile) {
          profileData = response.data.profile as User;
        } else if (response.data && hasNestedProfiles(response.data) && response.data.data.profiles.length > 0) {
          profileData = response.data.data.profiles[0];
        } else if (response.user) {
          profileData = response.user;
        } else if (response.data) {
          profileData = response.data as User;
        } else {
          console.warn('⚠️ No valid profile data found, using original user data');
          return user;
        }

        // Create enhanced user object with fresh profile data
        const enhancedUser: User = {
          ...user,
          first_name: profileData.first_name || user.first_name,
          last_name: profileData.last_name || user.last_name,
          phone: profileData.phone || user.phone,
          address: profileData.address || user.address,
          bio: profileData.bio || user.bio,
          // Role-specific fields
          ...(user.role === 'student' && {
            school: profileData.student?.school || profileData.school || user.school,
            program: profileData.student?.program || profileData.program || user.program,
            year_of_study: profileData.student?.year_of_study || profileData.year_of_study || user.year_of_study,
          }),
          ...((user.role === 'mentor' || user.role === 'supervisor') && {
            department: profileData.mentor?.department || profileData.supervisor?.department || profileData.department || user.department,
            organization: profileData.mentor?.organization || profileData.supervisor?.organization || profileData.organization || user.organization,
            expertise: profileData.mentor?.expertise || profileData.supervisor?.expertise || profileData.expertise || user.expertise,
            years_exp: profileData.mentor?.years_exp || profileData.supervisor?.years_exp || profileData.years_exp || user.years_exp,
          }),
        };

        console.log('✅ ProfileCompletionGuard: Enhanced user data:', enhancedUser);
        return enhancedUser;
      } else {
        console.warn('⚠️ Failed to fetch profile data, using original user data');
        return user;
      }
    } catch (error) {
      console.error('❌ Error fetching fresh profile data:', error);
      return user; // Fallback to original user data
    }
  };

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    // Don't check while loading auth - wait for auth state to stabilize
    if (isLoading) {
      setIsChecking(true);
      return;
    }

    // If no user after loading is complete, let other guards handle redirect
    // But don't return early while checking - wait for auth to fully load
    if (!user) {
      // Give auth a moment to stabilize (important for Google OAuth redirects)
      const checkAuthStabilized = setTimeout(() => {
        if (!user) {
          setIsChecking(false);
        }
      }, 1000); // Wait 1 second for auth state to stabilize (same as RoleRedirect)
      
      return () => clearTimeout(checkAuthStabilized);
    }

    // Fetch fresh profile data and check completion
    const checkProfileCompletion = async () => {
      console.log('🔍 ProfileCompletionGuard: Checking profile completion for user:', user);
      
      setIsChecking(true);
      
      const freshData = await fetchFreshProfileData();
      setFreshUserData(freshData);
      
      if (freshData) {
        const profileComplete = isProfileComplete(freshData);
        console.log('📋 ProfileCompletionGuard: Profile complete?', profileComplete);
        console.log('📋 ProfileCompletionGuard: Fresh user data:', freshData);
        
        if (!profileComplete) {
          console.log('⚠️ ProfileCompletionGuard: Profile incomplete, showing warning modal');
          setShowWarningModal(true);
        }
      }
      
      setIsChecking(false);
    };

    checkProfileCompletion();
  }, [user, isLoading]);

  // Show loading state while checking
  if (isLoading || isChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking profile...</p>
        </div>
      </div>
    );
  }

  // If profile is incomplete, show modal and block access
  const userToCheck = freshUserData || user;
  if (!isProfileComplete(userToCheck)) {
    return (
      <>
        {/* Profile Completion Form Modal */}
        {user && (
          <ProfileCompletionModal 
            isOpen={showProfileModal}
            onClose={() => {
              setShowProfileModal(false);
              setShowWarningModal(true); // Show warning modal again when form is closed
            }}
            user={user}
            onProfileComplete={() => {
              setShowProfileModal(false);
              setShowWarningModal(false);
              // Force a page refresh to update the user context
              window.location.reload();
            }}
          />
        )}
        
        {/* Warning Modal */}
        {showWarningModal && (
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Profile Incomplete</h2>
              <p className="text-gray-600 mb-6">
                Please complete your profile to access the dashboard. All required fields must be filled out.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowWarningModal(false);
                    setShowProfileModal(true);
                  }}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Complete Profile
                </button>
                <button
                  onClick={async () => {
                    try {
                      await logout();
                      window.location.href = '/auth/login';
                    } catch (error) {
                      console.error('Error during logout:', error);
                      window.location.href = '/auth/login';
                    }
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // Profile is complete, render children
  return <>{children}</>;
}
