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
import type { CredentialResponse } from '@react-oauth/google';

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const [showEmailVerificationModal, setShowEmailVerificationModal] = useState(false);
  const [showAccountDisabledModal, setShowAccountDisabledModal] = useState(false);
  const { login, user } = useAuth();
  const router = useRouter();

  // ---------------------------
  // EMAIL/PASSWORD LOGIN
  // ---------------------------
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setGoogleError(null);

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
      const actualData = response?.data?.data || response?.data;

      if (!actualData?.token || !actualData?.role) throw new Error("Invalid response from server");

      const userInfo = extractUserFromJWT(actualData.token);
      const expiresAt = getJWTExpirationTime(actualData.token);

      if (!userInfo || !expiresAt) throw new Error("Failed to decode JWT");

      // Build user object
      const username = actualData.full_name || actualData.name || `${actualData.first_name || ""} ${actualData.last_name || ""}`.trim() || email.split("@")[0];
      const normalizedRole = actualData.role.toLowerCase();
      const role: "student" | "mentor" | "supervisor" | "admin" =
        normalizedRole === "systemadmin" || normalizedRole === "opsadmin" ? "admin" : (normalizedRole as any);
      const adminType =
        normalizedRole === "systemadmin" ? "SystemAdmin" :
        normalizedRole === "opsadmin" ? "OpsAdmin" : undefined;

      await login({
        token: actualData.token,
        refreshToken: undefined,
        expiresAt,
        sessionId: actualData.session_id,
        user: { id: userInfo.id, username, email, role, adminType, image: undefined, googleId: undefined },
      });

      // Ensure cookies/state are written before navigation to satisfy middleware
      await new Promise((r) => setTimeout(r, 0));
      router.replace(getDashboardPath(role, adminType));

    } catch (err: any) {
      console.error("Login error:", err);

      if (err.status === 403) {
        setShowEmailVerificationModal(true);
      } else if (err.status === 401) {
        setError("Incorrect email or password");
      } else {
        setError("Unable to connect to the server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  // ---------------------------
  // GOOGLE LOGIN
  // ---------------------------
  const handleGoogleResponse = async (response: CredentialResponse) => {
    if (!response.credential) {
      setGoogleError("Failed to retrieve Google credentials");
      return;
    }

    setLoading(true);
    setError(null);
    setGoogleError(null);

    try {
      const res = await fetch("/api/auth/google-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_token: response.credential, role: "student" }),
      });

      const data = await res.json();

      if (!res.ok || !data?.token || !data?.user) {
        throw new Error(data?.message || "Google login failed");
      }

      // Build user object matching the expected structure
      // Backend returns: user_id, first_name, last_name, email, role
      // Frontend expects: id, username, email, role, first_name, last_name
      const user = data.user;
      const username = user.username || `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email?.split('@')[0] || 'user';
      const userId = user.id || user.user_id?.toString() || user.sub || '';
      
      // Normalize role (backend returns capitalized like "Student", "Mentor", etc.)
      const normalizedRole = user.role?.toLowerCase();
      const role: "student" | "mentor" | "supervisor" | "admin" =
        normalizedRole === "systemadmin" || normalizedRole === "opsadmin" ? "admin" : 
        normalizedRole as "student" | "mentor" | "supervisor" | "admin";
      const adminType =
        normalizedRole === "systemadmin" ? "SystemAdmin" :
        normalizedRole === "opsadmin" ? "OpsAdmin" : undefined;

      await login({
        token: data.token,
        refreshToken: undefined,
        expiresAt: getJWTExpirationTime(data.token) || Date.now() + 3600 * 1000,
        sessionId: data.session_id,
        user: {
          id: userId,
          user_id: typeof user.user_id === 'number' ? user.user_id : parseInt(user.user_id || '0') || undefined,
          username,
          email: user.email,
          role,
          adminType,
          image: user.image || user.picture,
          googleId: user.google_id || user.googleId,
          first_name: user.first_name,
          last_name: user.last_name,
        },
      });

      // Ensure cookies/state are written before navigation to satisfy middleware
      await new Promise((r) => setTimeout(r, 0));
      router.push(getDashboardPath(role, adminType));

    } catch (err: any) {
      console.error("Google login error:", err);
      setGoogleError(err.message || "Google login failed");
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------
  // JSX RENDER
  // ---------------------------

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
                    onSuccess={(data) => {
                      try {
                        const role = data?.role || (user?.role as any) || 'student';
                        const adminType = data?.adminType || (user as any)?.adminType;
                        const path = getDashboardPath(role, adminType);
                        router.replace(path);
                      } catch {}
                    }}
                    onError={(msg) => setGoogleError(msg)}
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
