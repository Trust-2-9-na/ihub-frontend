"use client";
import { useRouter } from "next/router";
import Link from "next/link";
import React, { useState, useEffect } from "react";
import Navbar from '../../../components/navbar/Navbar';
import { Buttons } from '../../../components/buttons/index';
import { PasswordInput } from "../../../components/inputs";
import { Key, CheckCircle, AlertCircle, ArrowLeft, Shield } from "lucide-react";
import { passwordApi } from '../../../lib/api/passwords';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();

  // Extract token from URL query params
  useEffect(() => {
    const { token: urlToken } = router.query;
    if (urlToken && typeof urlToken === 'string') {
      setToken(urlToken);
    }
  }, [router.query]);

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPasswordError(null);
    setConfirmPasswordError(null);
    setSuccess(false);

    // Check if token is available
    if (!token) {
      setError("Invalid or missing reset token. Please request a new password reset.");
      setLoading(false);
      return;
    }

    // Basic validation
    if (!password) {
      setPasswordError("Please enter your new password");
      setLoading(false);
      return;
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your new password");
      setLoading(false);
      return;
    }

    // Check if passwords match
    if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
      setLoading(false);
      return;
    }

    // Check password requirements
    if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters long");
      setLoading(false);
      return;
    }

    try {
      const response = await passwordApi.resetPassword(token, password, confirmPassword);
      
      if (response.success) {
        setSuccess(true);
        setError(null);
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push('/auth/login');
        }, 3000);
      } else {
        setError(response.message || "Failed to reset password. Please try again.");
      }
    } catch (err) {
      console.error("Reset password error:", err);
      setError("Unable to reset password. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  // Handle password change to clear errors
  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (passwordError) {
      setPasswordError(null);
    }
  };

  // Handle confirm password change to clear errors
  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    if (confirmPasswordError) {
      setConfirmPasswordError(null);
    }
    // Real-time match validation
    if (password && value !== password) {
      setConfirmPasswordError("Passwords do not match");
    } else if (confirmPasswordError && value === password) {
      setConfirmPasswordError(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-secondary via-primary-50 to-primary-100">
      <Navbar />

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8">
        {/* Header */}
        <div className="w-full max-w-6xl text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-[#0C1E74] to-[#0C1E74] bg-clip-text text-transparent mb-2">
            iHub
          </h1>
        </div>

        {/* Main Content */}
        <div className="w-full max-w-md">
          <div className="bg-background-primary rounded-2xl shadow-2xl overflow-hidden border border-border-primary">
            <div className="flex flex-col min-h-[500px]">
              {/* Form Section */}
              <div className="flex-1 flex items-center justify-center p-8 lg:p-12 bg-gradient-to-br from-background-secondary to-primary-50">
                <form
                  onSubmit={handleResetPassword}
                  className="w-full space-y-6"
                >

                  {/* Form Header */}
                  <div className="text-center mb-8">
                    <div className="flex items-center justify-center mb-6">
                      <div className="p-4 bg-primary-100 rounded-2xl">
                        <Key className="text-primary-600" size={32} />
                      </div>
                    </div>
                    <h2 className="text-4xl font-bold text-primary-700 mb-2">
                      Reset Password
                    </h2>
                    <p className="text-text-secondary">
                      Enter your new password below. Make sure it's strong and secure.
                    </p>
                  </div>

                  {!success ? (
                    <>
                      {/* Password Input */}
                      <div className="space-y-5">
                        <PasswordInput
                          label="New Password"
                          name="password"
                          placeholder="Enter your new password"
                          value={password}
                          onChange={handlePasswordChange}
                          error={passwordError || undefined}
                          showStrengthIndicator
                          minLength={8}
                          requireUppercase
                          requireNumbers
                          requireSpecialChars
                          required
                        />

                         {/* Confirm Password Input */}
                         <PasswordInput
                           label="Confirm Password"
                           name="confirmPassword"
                           placeholder="Confirm your new password"
                           value={confirmPassword}
                           onChange={handleConfirmPasswordChange}
                           error={confirmPasswordError || undefined}
                           minLength={8}
                           required
                         />
                      </div>

                      {/* Error Messages */}
                      {error && (
                        <div className="bg-error/10 border border-error/20 rounded-lg p-4 animate-in slide-in-from-top-2 duration-300">
                          <div className="flex items-start">
                            <AlertCircle className="w-5 h-5 text-error mr-3 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <span className="text-error text-sm font-medium">{error}</span>
                            </div>
                          </div>
                        </div>
                      )}

                       {/* Submit Button */}
                       <Buttons
                         type="submit"
                         variant="contained"
                         color="add"
                         size="large"
                         fullWidth
                         loading={loading}
                         className="mt-6"
                       >
                         {loading ? (
                           "Resetting..."
                         ) : (
                           <div className="flex items-center justify-center space-x-2">
                             <Shield className="w-5 h-5" />
                             <span>Reset Password</span>
                           </div>
                         )}
                       </Buttons>

                       {/* Back to Login Link */}
                       <div className="mt-6 text-center">
                         <Link
                           href="/auth/login"
                           className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium transition-colors"
                         >
                           <ArrowLeft className="w-4 h-4 mr-2" />
                           Back to Login
                         </Link>
                       </div>
                     </>
                   ) : (
                    <div className="space-y-6">
                      {/* Success Message */}
                      <div className="bg-success/10 border border-success/20 rounded-lg p-6 animate-in slide-in-from-top-2 duration-300">
                        <div className="flex items-start">
                          <CheckCircle className="w-6 h-6 text-success mr-4 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <h3 className="text-success font-semibold text-lg mb-2">
                              Password Reset Successful!
                            </h3>
                            <p className="text-text-secondary text-sm mb-4">
                              Your password has been reset successfully. You can now log in with your new password.
                            </p>
                            <div className="text-sm text-text-secondary space-y-1">
                              <p>• Redirecting to login page in a moment...</p>
                              <p>• If you don't see the redirect, click the button below</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Back to Login Button */}
                      <Buttons
                        type="button"
                        variant="contained"
                        color="primary"
                        size="large"
                        fullWidth
                        onClick={() => router.push("/auth/login")}
                      >
                        Go to Login
                      </Buttons>


                      
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

