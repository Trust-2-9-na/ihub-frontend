import React, { useState } from 'react';
import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { googleSignIn } from '../../lib/api/google-auth';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import { getDashboardPath } from '../../lib/utils/dashboard';
interface GoogleLoginButtonProps {
  onSuccess?: (data?: { role: 'student' | 'mentor' | 'supervisor' | 'admin'; adminType?: 'SystemAdmin' | 'OpsAdmin' }) => void;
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

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (loading || disabled) return;
    setLoading(true);
    try {
      const result = await googleSignIn(response);

      if (result.success && result.user && result.token) {
        // Create token data with proper expiration

        const validAdminTypes = ["SystemAdmin", "OpsAdmin"] as const;
        const adminType = validAdminTypes.includes(result.user.adminType as any)
          ? (result.user.adminType as "SystemAdmin" | "OpsAdmin")
          : undefined;


        const normalizedRole = String(result.user.role || '').toLowerCase();
        const role: 'student' | 'mentor' | 'supervisor' | 'admin' =
          normalizedRole === 'systemadmin' || normalizedRole === 'opsadmin'
            ? 'admin'
            : (['student','mentor','supervisor','admin'].includes(normalizedRole) ? normalizedRole : 'student') as any;

        const now = Date.now();
        const calculatedExpiresAt = Math.max(result.expiresAt || 0, now + 60 * 60 * 1000); // at least 1 hour

        const tokenData = {
          token: result.token,
          refreshToken: result.refreshToken,
          expiresAt: calculatedExpiresAt,
          sessionId: (result as any).sessionId,
          user: {
            id: result.user.id,
            username: result.user.name,
            email: result.user.email,
            role,
            image: result.user.image,
            googleId: result.user.id,
            adminType,
          },
        };

        // Update auth context with Google user data
        await login(tokenData);

        // Ensure cookies/state are flushed before navigation
        await new Promise((r) => setTimeout(r, 0));

        // Redirect to appropriate dashboard
        const redirectPath = getDashboardPath(tokenData.user.role, tokenData.user.adminType);
        if (typeof window !== 'undefined') {
          window.location.href = redirectPath;
        }

        onSuccess?.({ role, adminType });
      } else {
        const errorMessage = result.message || 'Failed to sign in with Google';
        onError?.(errorMessage);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'An error occurred during Google sign-in';
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const mapSize = (s: 'sm' | 'md' | 'lg'): 'small' | 'medium' | 'large' =>
    s === 'sm' ? 'small' : s === 'lg' ? 'large' : 'medium';

  return (
    <div className={`w-full ${className}`}>
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={() => onError?.('Google login failed')}
        size={mapSize(size)}
        theme={variant === 'outline' || variant === 'minimal' ? 'outline' : 'filled_blue'}
        width="100%"
        useOneTap={false}
      />
    </div>
  );
}
