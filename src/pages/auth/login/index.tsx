"use client";
import { useAuth } from '../../../context/AuthContext';
import { useRouter } from "next/router";
import Link from "next/link";
import React, { useState } from "react";
import Navbar from '../../../components/navbar/Navbar';
import { Buttons } from '../../../components/buttons/index';
import FormField from "../../../components/forms/FormField";
import GoogleLoginButton from "../../../components/buttons/GoogleLoginButton";
import { login as apiLogin } from "../../../lib/api";
import { getDashboardPath } from "../../../lib/utils/dashboard";
import { decodeJWT, extractUserFromJWT, getJWTExpirationTime } from "../../../lib/utils/jwtDecoder";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);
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
      // Backend returns: { data: { token, role }, status, status_code }
      const { data } = response;

      // Validate response structure
      if (!data || !data.token || !data.role) {
        throw new Error("Invalid response from server");
      }

      console.log("Backend response:", response);
      console.log("Extracted data:", data);

      // Decode JWT token to extract user information and expiration
      const jwtPayload = decodeJWT(data.token);
      if (!jwtPayload) {
        throw new Error("Invalid token format");
      }

      // Extract user information from JWT
      const userInfo = extractUserFromJWT(data.token);
      if (!userInfo) {
        throw new Error("Failed to extract user information from token");
      }

      // Get expiration time from JWT
      const expiresAt = getJWTExpirationTime(data.token);
      if (!expiresAt) {
        throw new Error("Failed to extract expiration time from token");
      }

      // Create user object for AuthContext
      const user = {
        id: userInfo.id,
        username: email.split('@')[0], // Use email prefix as username
        email: email,
        role: data.role.toLowerCase() as "student" | "mentor" | "supervisor" | "admin",
        adminType: userInfo.adminType as "SystemAdmin" | "OpsAdmin" | undefined,
        image: undefined,
        googleId: undefined
      };

      // Create token data with proper expiration
      const tokenData = {
        token: data.token,
        refreshToken: undefined, // No refresh token in current response
        expiresAt: expiresAt,
        user: user
      };

      await login(tokenData);

      console.log("Login successful:", data);

      // Redirect to role-specific dashboard
      const redirectPath = getDashboardPath(data.role.toLowerCase() as "student" | "mentor" | "supervisor" | "admin", user.adminType);
      
      // Use window.location.href for secure redirects to avoid security errors
      if (typeof window !== 'undefined') {
        window.location.href = redirectPath;
      } else {
        // Fallback for SSR
        router.push(redirectPath);
      }

    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        {/* Header */}
        <div className="w-full max-w-6xl text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Innovation Hub
          </h1>
          <p className="text-lg text-gray-600">Welcome, Please sign in to your account</p>
        </div>

        {/* Main Content */}
        <div className="w-full max-w-6xl">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
            <div className="flex flex-col lg:flex-row min-h-[600px]">
              {/* Left Side - Form */}
              <div className="flex-1 flex items-center justify-center p-8 lg:p-12 bg-gradient-to-br from-gray-50 to-blue-50">
                <form
                  onSubmit={handleLogin}
                  className="w-full max-w-md space-y-6"
                >
                  {/* Form Header */}
                  <div className="text-center mb-8">
                    <h2 className="text-4xl font-bold text-blue-600 mb-2">
                      Sign In
                    </h2>
                    <p className="text-gray-600">Enter your credentials to access your account</p>
                  </div>

                  {/* Form Fields */}
                  <div className="space-y-5">
                    <FormField
                      label="Email Address"
                      name="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />

                    <FormField
                      label="Password"
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>

                  {/* Error Messages */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span className="text-red-800 text-sm font-medium">{error}</span>
                      </div>
                    </div>
                  )}

                  {googleError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <svg className="w-5 h-5 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        <span className="text-red-800 text-sm font-medium">{googleError}</span>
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

                  {/* Sign Up Link */}
                  <div className="text-center pt-4">
                    <p className="text-gray-600 text-sm">
                      Don&apos;t have an account?{" "}
                      <Link
                        href="/auth/signup"
                        className="text-blue-600 hover:text-blue-700 font-medium hover:underline transition-colors"
                      >
                        Create one here
                      </Link>
                    </p>
                  </div>

                  {/* Divider */}
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-white text-gray-500 font-medium">Or continue with</span>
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
              <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-500 to-indigo-600 items-center justify-center p-8">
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
                  <h3 className="text-2xl font-bold mb-4">Welcome to Innovation Hub</h3>
                  <p className="text-blue-100 text-lg leading-relaxed">
                    Connect, collaborate, and innovate with students, mentors, and supervisors in our dynamic learning environment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
