import React, { useState } from 'react';
import { googleSignIn } from '../../lib/api/google-auth';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import { getDashboardPath } from '../../lib/utils/dashboard';
import Spinner from '../spinners/Spinners';
import { colors } from '../../styles/components/theme/colors';

import Buttons from './Buttons';
interface GoogleLoginButtonProps {
  onSuccess?: () => void;
  onError?: (error: string) => void;
  className?: string;
  variant?: 'default' | 'outline' | 'minimal';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

export default function GoogleLoginButton({
  onSuccess,
  onError,
  className = '',
  variant = 'default',
  size = 'md',
  disabled = false,
}: GoogleLoginButtonProps) {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleGoogleSignIn = async () => {
    if (loading || disabled) return;

    setLoading(true);
    
    try {
      const result = await googleSignIn();
      
      if (result.success && result.user && result.token) {
        // Create token data with proper expiration
        const tokenData = {
          token: result.token,
          refreshToken: result.refreshToken,
          expiresAt: result.expiresAt || (Date.now() + (60 * 60 * 1000)), // 1 hour from now if not provided
          user: {
            id: result.user.id,
            username: result.user.name,
            email: result.user.email,
            role: result.user.role as "student" | "mentor" | "supervisor" | "admin" || "student",
            image: result.user.image,
            googleId: result.user.id,
          },
        };

        // Update auth context with Google user data
        await login(tokenData);

        // Redirect to appropriate dashboard
        const redirectPath = getDashboardPath(result.user.role as "student" | "mentor" | "supervisor" | "admin" || "student", result.user.adminType);
        if (typeof window !== 'undefined') {
          window.location.href = redirectPath;
        }
        
        onSuccess?.();
      } else {
        const errorMessage = result.message || 'Failed to sign in with Google';
        onError?.(errorMessage);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred during Google sign-in';
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const buttonClasses = [
    'flex items-center justify-center space-x-2 w-full',
    variant === 'outline' ? 'border-2 border-google-blue text-google-blue hover:bg-google-blue hover:text-white' : 
    variant === 'minimal' ? 'text-google-blue hover:bg-google-blue/10' : 
    'text-white hover:opacity-90',
    size === 'sm' ? 'px-3 py-1.5 text-sm' : size === 'lg' ? 'px-6 py-3 text-lg' : 'px-4 py-2 text-base',
    loading ? 'opacity-50 cursor-not-allowed' : '',
    disabled ? 'opacity-50 cursor-not-allowed' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <Buttons type="button"
      onClick={handleGoogleSignIn}
      disabled={loading || disabled}
      className={buttonClasses}
      style={{ backgroundColor: colors.google.background }}
      aria-label="Sign in with Google"
    >
      {loading ? (
        <>
          <Spinner size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} color="currentColor" />
          <span>Signing in...</span>
        </>
      ) : (
        <>
          <svg
            className=""
            width="20"
            height="20"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Continue with Google</span>
        </>
      )}
    </Buttons>
  );
}
