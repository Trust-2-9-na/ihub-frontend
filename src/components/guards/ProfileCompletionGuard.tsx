"use client";
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User } from '../../context/AuthContext';
import { isProfileComplete } from '../../lib/utils/profileCompletion';
import ProfileCompletionModal from '../modals/ProfileCompletionModal';

interface ProfileCompletionGuardProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export default function ProfileCompletionGuard({ 
  children, 
  redirectTo 
}: ProfileCompletionGuardProps) {
  const { user, isLoading } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    // Don't check while loading auth
    if (isLoading) return;

    // If no user, let other guards handle redirect
    if (!user) {
      setIsChecking(false);
      return;
    }

    // Check if profile is complete
    const profileComplete = isProfileComplete(user);
    
    if (!profileComplete) {
      setShowWarningModal(true);
    }
    
    setIsChecking(false);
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
  if (!isProfileComplete(user)) {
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
                  onClick={() => {
                    // Logout user if they don't want to complete profile
                    window.location.href = '/auth/login';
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
