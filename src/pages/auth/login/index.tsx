"use client";
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from "next/router";
import Link from "next/link";
import React, { useState } from "react";
import Navbar from '../../../components/navbar/Navbar';
import { Buttons } from '../../../components/buttons/index';
import { EmailInput, PasswordInput } from "../../../components/inputs";
import GoogleLoginButton from "../../../components/buttons/GoogleLoginButton";
import { login as apiLogin } from "../../../lib/api";
import { getDashboardPath } from "../../../lib/utils/dashboard";
import { decodeJWT, extractUserFromJWT, getJWTExpirationTime } from "../../../lib/utils/jwtDecoder";
import { EmailVerificationModal, AccountDisabledModal } from '../../../components/modals';
import { colors } from '../../../styles/components/theme/colors';

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [showEmailVerificationModal, setShowEmailVerificationModal] = useState(false);
  const [showAccountDisabledModal, setShowAccountDisabledModal] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleGoogleSuccess = () => {
    setGoogleError(null);
    setError(null);
  };

  const handleGoogleError = (error: string) => {
    setGoogleError(error);
    setError(null);
  };

  async function handleLogin(e: React.FormEvent) {
    console.log("Login form submitted")
    e.preventDefault();
    setLoading(true);
    setError(null);
    setGoogleError(null);

    // Basic validation
    if (!email || !password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    try {
      const response = await apiLogin(email, password);

      // Handle the new backend response structure
      // Backend returns: { data: { full_name, role, token }, status, status_code }
      const { data } = response;

      // Check if we need to access nested data
      const actualData = data?.data || data;

      console.log('🔍 Login response debugging:', {
        fullResponse: response,
        data: data,
        actualData: actualData,
        actualDataKeys: actualData ? Object.keys(actualData) : 'no data'
      });

      // Validate response structure
      if (!actualData || !actualData.token || !actualData.role) {
        
        throw new Error("Invalid response from server");
      }

      // Decode JWT token to extract user information and expiration
      const jwtPayload = decodeJWT(actualData.token);
      if (!jwtPayload) {
        throw new Error("Invalid token format");
      }

      // Extract user information from JWT
      const userInfo = extractUserFromJWT(actualData.token);
      
      
      if (!userInfo) {
        throw new Error("Failed to extract user information from token");
      }

      // Get expiration time from JWT
      const expiresAt = getJWTExpirationTime(actualData.token);
      if (!expiresAt) {
        throw new Error("Failed to extract expiration time from token");
      }

      // Create user object for AuthContext
      // Try to get username from multiple sources
      let username = '';
      
      // Check backend response fields
      if (actualData.full_name && actualData.full_name.trim()) {
        username = actualData.full_name.trim();
      } else if (actualData.username && actualData.username.trim()) {
        username = actualData.username.trim();
      } else if (actualData.name && actualData.name.trim()) {
        username = actualData.name.trim();
      } else if (actualData.first_name && actualData.last_name) {
        username = `${actualData.first_name} ${actualData.last_name}`.trim();
      } else if (actualData.first_name) {
        username = actualData.first_name.trim();
      } else {
        username = email.split('@')[0]; // Fallback to email prefix
      }


      // Extract and normalize role
      const normalizedRole = actualData.role.toLowerCase();
      let role: "student" | "mentor" | "supervisor" | "admin" = normalizedRole as any;
      let adminType: "SystemAdmin" | "OpsAdmin" | undefined = userInfo.adminType as "SystemAdmin" | "OpsAdmin" | undefined;
      
      // If adminType is undefined, infer it from the role
      if (!adminType && (normalizedRole === 'systemadmin' || normalizedRole === 'opsadmin')) {
        role = 'admin';
        adminType = normalizedRole === 'systemadmin' ? 'SystemAdmin' : 'OpsAdmin';
      } else if (normalizedRole === 'systemadmin' || normalizedRole === 'opsadmin') {
        role = 'admin';
      }
      
      const user = {
        id: userInfo.id,
        username: username,
        email: email,
        role: role,
        adminType: adminType,
        image: undefined,
        googleId: undefined
      };

      // Create token data with proper expiration
      const tokenData = {
        token: actualData.token,
        refreshToken: undefined, // No refresh token in current response
        expiresAt: expiresAt,
        user: user
      };

      await login(tokenData);

      console.log("Login successful:", data);

      // Redirect to role-specific dashboard
      const redirectPath = getDashboardPath(role, user.adminType);
      
      // Use window.location.href for secure redirects to avoid security errors
      if (typeof window !== 'undefined') {
        window.location.href = redirectPath;
      } else {
        // Fallback for SSR
        router.push(redirectPath);
      }

    } catch (err: any) {
      console.error("Login error:", err);
      
      // Check if account is disabled first (before other 403 handling)
      const isAccountDisabled = err.raw?.status === "Account disabled" || 
                                err.message === "Account disabled";
      
      if (isAccountDisabled) {
        // Show modal for disabled account
        setShowAccountDisabledModal(true);
        setError(null);
        return;
      }
      
      // Handle specific backend error responses
      if (err.status === 401) {
        // Incorrect email or password
        setError("Incorrect email or password. Please check your credentials and try again.");
      } else if (err.status === 403) {
        // Unverified email - show modal instead of inline error
        setShowEmailVerificationModal(true);
        setError(null);
      } else if (err.status && err.status >= 400) {
        // Other HTTP errors - use backend message if available
        setError(err.message || "Login failed. Please try again.");
      } else {
        setError("Unable to connect to the server. Please check your internet connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-secondary via-primary-50 to-primary-100">
      <Navbar />

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        {/* Header */}
        <div className="w-full max-w-6xl text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-[#0C1E74] to-[#0C1E74] bg-clip-text text-transparent mb-2">
            iHub
          </h1>
          <p className="text-lg text-text-secondary">Welcome, Please sign in to your account</p>
        </div>

        {/* Main Content */}
        <div className="w-full max-w-6xl">
          <div className="bg-background-primary rounded-2xl shadow-2xl overflow-hidden border border-border-primary">
            <div className="flex flex-col lg:flex-row min-h-[600px]">
              {/* Left Side - Form */}
              <div className="flex-1 flex items-center justify-center p-8 lg:p-12 bg-gradient-to-br from-background-secondary to-primary-50">
                <form
                  onSubmit={handleLogin}
                  className="w-full max-w-md space-y-6"
                >
                  {/* Form Header */}
                  <div className="text-center mb-8">
                    <h2 className="text-4xl font-bold text-primary-700 mb-2">
                      Sign In
                    </h2>
                    <p className="text-text-secondary">Enter your credentials to access your account</p>
                  </div>

                  {/* Form Fields */}
                  <div className="space-y-5">
                    <EmailInput
                      label="Email Address"
                      name="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={setEmail}
                      validateOnBlur
                      required
                    />

                    <PasswordInput
                      label="Password"
                      name="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={setPassword}
                      required
                    />
                  </div>

                  {/* Error Messages */}
                  {error && (
                    <div className="bg-error/10 border border-error/20 rounded-lg p-4 animate-in slide-in-from-top-2 duration-300">
                      <div className="flex items-start">
                        <svg className="w-5 h-5 text-error mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <div className="flex-1">
                          <span className="text-error text-sm font-medium block">{error}</span>
                          {error.includes("Email not verified") && (
                            <div className="mt-2 text-xs text-error/80">
                              <p>• Check your email inbox (including spam folder)</p>
                              <p>• Click the verification link in the email</p>
                              <p>• If you didn't receive the email, you can request a new one</p>
                            </div>
                          )}
                          {error.includes("disabled") && (
                            <div className="mt-2 text-xs text-error/80">
                              <p>• Your account access has been temporarily suspended</p>
                              <p>• Please contact the system administrator for assistance</p>
                              <p>• Email: admin@innovationhub.com</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {googleError && (
                    <div className="bg-error/10 border border-error/20 rounded-lg p-4 animate-in slide-in-from-top-2 duration-300">
                      <div className="flex items-start">
                        <svg className="w-5 h-5 text-error mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <div className="flex-1">
                          <span className="text-error text-sm font-medium block">{googleError}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Login Button */}
                  <Buttons
                    type="submit"
                    variant="contained"
                    color="add"
                    size="large"
                    fullWidth
                    loading={loading}
                    className="mt-6"
                  >
                    {loading ? "Signing in..." : "Sign In"}
                  </Buttons>

                  {/* Forgot Password Link */}
                  <div className="flex justify-center pt-2">
                    <Link
                      href="/auth/forgot-password"
                      className="text-sm text-primary-700 hover:text-primary-600 font-medium hover:underline transition-colors"
                    >
                      Forgot your password?
                    </Link>
                  </div>

                  {/* Sign Up Link */}
                  <div className="text-center pt-2">
                    <p className="text-text-secondary text-sm">
                      Don&apos;t have an account?{" "}
                      <Link
                        href="/auth/signup"
                        className="text-primary-700 hover:text-primary-600 font-medium hover:underline transition-colors"
                      >
                        Create one here
                      </Link>
                    </p>
                  </div>

                  {/* Divider */}
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border-primary" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-background-primary text-text-tertiary font-medium">Or continue with</span>
                    </div>
                  </div>

                  {/* Google Login Button */}
                  <GoogleLoginButton
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    className="w-full"
                    size="lg"
                  />
                </form>
              </div>

              {/* Right Side - Illustration */}
              <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0C1E74] to-[#0C1E74] items-center justify-center p-8">
                <div className="text-center text-white">
                  <img
                    src="/images/login-illustration-2.png"
                    alt="Login Illustration"
                    className="max-w-full h-auto mb-6 drop-shadow-lg"
                    onError={(e) => {
                      console.log('Image failed to load:', e.currentTarget.src);
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <h3 className="text-2xl font-bold mb-4">Welcome to iHub</h3>
                  <p className="text-primary-100 text-lg leading-relaxed">
                    Connect, collaborate, and innovate with students, mentors, and supervisors in our dynamic learning environment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Email Verification Modal */}
      <EmailVerificationModal
        isOpen={showEmailVerificationModal}
        onClose={() => setShowEmailVerificationModal(false)}
        email={email}
      />

      {/* Account Disabled Modal */}
      <AccountDisabledModal
        isOpen={showAccountDisabledModal}
        onClose={() => setShowAccountDisabledModal(false)}
      />
    </div>
  );
}
