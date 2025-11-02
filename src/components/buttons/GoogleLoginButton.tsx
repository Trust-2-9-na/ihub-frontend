import React, { useState, useEffect, useRef } from 'react';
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
  role?: 'student' | 'mentor' | 'supervisor';
}

export default function GoogleLoginButton({
  onSuccess,
  onError,
  className = '',
  variant = 'default',
  size = 'md',
  disabled = false,
  role = 'student',
}: GoogleLoginButtonProps) {
  const [loading, setLoading] = useState(false);
  const [buttonLoadError, setButtonLoadError] = useState(false);
  const [isButtonVisible, setIsButtonVisible] = useState(false);
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const { login } = useAuth();
  const router = useRouter();

  // Check if Google button loads successfully and detect 403 errors
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let checkInterval: NodeJS.Timeout | null = null;
    let checkTimeout: NodeJS.Timeout | null = null;
    let iframeLoadError = false;

    // Monitor network requests for 403 errors on Google Sign-In endpoints
    const detect403Error = () => {
      if (buttonContainerRef.current) {
        const iframe = buttonContainerRef.current.querySelector('iframe[src*="accounts.google.com"]') as HTMLIFrameElement;
        if (iframe) {
          iframe.onerror = () => {
            iframeLoadError = true;
          };
          
          // Check if iframe loaded successfully
          iframe.onload = () => {
            try {
              // Try to access iframe content - if it fails due to CORS/403, we'll catch it
              const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
              if (!iframeDoc && iframe.src.includes('accounts.google.com')) {
                // Iframe loaded but we can't access content, might be a 403
                console.warn('⚠️ Google Sign-In iframe loaded but may have encountered an error');
              }
            } catch (e) {
              // CORS error is expected, but if we get here, the iframe likely didn't load properly
              if (e instanceof Error && e.name !== 'SecurityError') {
                console.warn('⚠️ Google Sign-In iframe error:', e);
              }
            }
          };
        }
      }
    };

    // Use MutationObserver to detect when button loads
    const observer = new MutationObserver(() => {
      detect403Error();
      
      if (buttonContainerRef.current) {
        const iframe = buttonContainerRef.current.querySelector('iframe[src*="accounts.google.com"]');
        const button = buttonContainerRef.current.querySelector('button, [role="button"], div[id*="button"]');
        
        if (iframe || button) {
          setIsButtonVisible(true);
          setButtonLoadError(false);
          if (checkInterval) clearInterval(checkInterval);
          if (checkTimeout) clearTimeout(checkTimeout);
          observer.disconnect();
        }
      }
    });

    // Start observing the container
    if (buttonContainerRef.current) {
      observer.observe(buttonContainerRef.current, {
        childList: true,
        subtree: true,
        attributes: true,
      });
    }

    // Fallback: Set a timeout to detect if the button hasn't loaded
    checkTimeout = setTimeout(() => {
      if (buttonContainerRef.current) {
        // Check if there's an iframe (Google Sign-In button)
        const iframe = buttonContainerRef.current.querySelector('iframe[src*="accounts.google.com"]');
        const button = buttonContainerRef.current.querySelector('button, [role="button"], div[id*="button"]');
        
        // Check for 403 error indicators
        const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
        const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
        
        // If neither iframe nor button exists after timeout, it likely failed to load
        if (!iframe && !button) {
          setButtonLoadError(true);
          console.error('❌ Google Sign-In button failed to load. Possible causes:');
          console.error('  1. 403 Forbidden: Client ID not authorized for current origin');
          console.error('     Current origin:', currentOrigin);
          console.error('     Client ID:', clientId?.substring(0, 20) + '...');
          console.error('     → Check Google Cloud Console > APIs & Services > Credentials');
          console.error('     → Ensure this origin is in "Authorized JavaScript origins"');
          console.error('  2. Third-party cookies being blocked (common in Chrome/Edge)');
          console.error('  3. Privacy/Ad-blocking extensions');
          console.error('  4. Browser privacy settings');
          
          // Check browser type
          const isChrome = /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
          const isEdge = /Edg/.test(navigator.userAgent);
          
          if (isChrome || isEdge) {
            console.warn('💡 Chrome/Edge users: Go to Settings > Privacy and security > Third-party cookies');
            console.warn('   Enable "Allow all cookies" or "Allow third-party cookies"');
          }
        } else {
          setIsButtonVisible(true);
        }
      }
      observer.disconnect();
    }, 3000); // Check after 3 seconds

    // Also periodically check
    checkInterval = setInterval(() => {
      detect403Error();
      
      if (buttonContainerRef.current) {
        const iframe = buttonContainerRef.current.querySelector('iframe[src*="accounts.google.com"]');
        const button = buttonContainerRef.current.querySelector('button, [role="button"], div[id*="button"]');
        
        if (iframe || button) {
          setIsButtonVisible(true);
          setButtonLoadError(false);
          clearInterval(checkInterval!);
          clearTimeout(checkTimeout!);
          observer.disconnect();
        }
      }
    }, 500);

    return () => {
      observer.disconnect();
      if (checkInterval) clearInterval(checkInterval);
      if (checkTimeout) clearTimeout(checkTimeout);
    };
  }, []);

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    if (loading || disabled) return;
    setLoading(true);
    try {
      // Pass the role prop to googleSignIn so it creates the correct account type
      const result = await googleSignIn(response, role);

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

  // Check if Google Client ID is configured
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  
  if (!googleClientId) {
    return (
      <div className={`w-full ${className} p-4 text-center text-red-600 border border-red-300 rounded`}>
        <p>Google Sign-In is not configured. Please set NEXT_PUBLIC_GOOGLE_CLIENT_ID in your environment variables.</p>
      </div>
    );
  }

  // Show error message if button failed to load
  if (buttonLoadError) {
    const isChrome = typeof window !== 'undefined' && /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor);
    const isEdge = typeof window !== 'undefined' && /Edg/.test(navigator.userAgent);
    const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    
    return (
      <div className={`w-full ${className}`}>
        <div className="p-4 border border-red-300 bg-red-50 rounded-lg">
          <p className="text-sm text-red-800 font-medium mb-2">
            ❌ Google Sign-In button failed to load
          </p>
          
          <div className="mb-3 p-3 bg-white rounded border border-red-200">
            <p className="text-xs font-semibold text-red-900 mb-2">Most Common Cause: 403 Forbidden Error</p>
            <p className="text-xs text-red-800 mb-2">
              Your Google OAuth Client ID is not authorized for the current origin.
            </p>
            <div className="text-xs text-red-700 bg-red-50 p-2 rounded mb-2 font-mono">
              <div><strong>Current Origin:</strong> {currentOrigin}</div>
              <div><strong>Client ID:</strong> {clientId ? clientId.substring(0, 30) + '...' : 'Not configured'}</div>
            </div>
            <p className="text-xs font-medium text-red-800 mb-2">Fix this in Google Cloud Console:</p>
            <ol className="text-xs text-red-700 list-decimal list-inside space-y-1 mb-2">
              <li>Go to <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="underline">Google Cloud Console → APIs & Services → Credentials</a></li>
              <li>Find your OAuth 2.0 Client ID (ends with <code className="bg-red-100 px-1 rounded">.apps.googleusercontent.com</code>)</li>
              <li>Click Edit (pencil icon)</li>
              <li>Under <strong>"Authorized JavaScript origins"</strong>, add: <code className="bg-red-100 px-1 rounded">{currentOrigin}</code></li>
              <li>If using <code className="bg-red-100 px-1 rounded">localhost</code>, also add <code className="bg-red-100 px-1 rounded">http://localhost:3000</code> (or your port)</li>
              <li>Click <strong>Save</strong></li>
              <li>Wait 1-2 minutes for changes to propagate, then refresh this page</li>
            </ol>
          </div>
          
          <div className="mb-3 p-3 bg-white rounded border border-yellow-200">
            <p className="text-xs font-medium text-yellow-800 mb-2">Other Possible Causes:</p>
            <ul className="text-xs text-yellow-700 list-disc list-inside space-y-1 mb-2">
              <li>Third-party cookies blocked (common in Chrome/Edge)</li>
              <li>Privacy/Ad-blocking extensions interfering</li>
              <li>Network or CORS issues</li>
            </ul>
            
            {(isChrome || isEdge) && (
              <div className="mt-2 pt-2 border-t border-yellow-200">
                <p className="text-xs font-medium text-yellow-800 mb-2">To enable third-party cookies in {isChrome ? 'Chrome' : 'Edge'}:</p>
                <ol className="text-xs text-yellow-700 list-decimal list-inside space-y-1">
                  <li>Open Settings ({isChrome ? 'chrome://settings' : 'edge://settings'})</li>
                  <li>Go to "Privacy and security" → "Third-party cookies"</li>
                  <li>Select "Allow all cookies" or "Allow third-party cookies"</li>
                </ol>
              </div>
            )}
          </div>
          
          <button
            onClick={() => {
              setButtonLoadError(false);
              setIsButtonVisible(false);
              // Force a re-render
              window.location.reload();
            }}
            className="text-xs text-red-800 underline hover:text-red-900 font-medium"
          >
            Refresh page after fixing configuration
          </button>
        </div>
        {/* Still render the button in case it loads on retry */}
        <div ref={buttonContainerRef} className="mt-2 opacity-0 h-0 overflow-hidden pointer-events-none">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {}}
            size={mapSize(size)}
            theme={variant === 'outline' || variant === 'minimal' ? 'outline' : 'filled_blue'}
            width="100%"
            useOneTap={false}
            text="signin_with"
            shape="rectangular"
            logoAlignment="left"
            locale="en"
          />
        </div>
      </div>
    );
  }

  return (
    <div ref={buttonContainerRef} className={`w-full ${className}`}>
      {!isButtonVisible && (
        <div className="mb-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
          Loading Google Sign-In...
        </div>
      )}
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={(error) => {
          console.error('Google Sign-In error:', error);
          // Check if it's a cookie/iframe blocking error
          if (error && typeof error === 'object' && 'type' in error && error.type === 'popup_failed_to_open') {
            setButtonLoadError(true);
            onError?.('Google Sign-In failed: Please enable third-party cookies in your browser settings');
          } else {
            onError?.('Google login failed');
          }
        }}
        size={mapSize(size)}
        theme={variant === 'outline' || variant === 'minimal' ? 'outline' : 'filled_blue'}
        width="100%"
        useOneTap={false}
        text="signin_with"
        shape="rectangular"
        logoAlignment="left"
        locale="en"
      />
    </div>
  );
}
