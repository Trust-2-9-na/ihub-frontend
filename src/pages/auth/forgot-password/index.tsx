"use client";
import { useRouter } from "next/router";
import Link from "next/link";
import React, { useState } from "react";
import Navbar from '../../../components/navbar/Navbar';
import { Buttons } from '../../../components/buttons/index';
import { EmailInput } from "../../../components/inputs";
import { Mail, CheckCircle, AlertCircle, ArrowLeft, Send } from "lucide-react";
import { passwordApi } from '../../../lib/api/passwords';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // Basic validation
    if (!email) {
      setError("Please enter your email address");
      setLoading(false);
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    try {
      const response = await passwordApi.forgotPassword(email);

      if (response.success) {
        setSuccess(true);
        setError(null);
      } else {
        setError(response.message || "Failed to send password reset email");
      }
    } catch (err) {
      console.error("Forgot password error:", err);
      setError("Unable to connect to the server. Please check your internet connection and try again.");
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
        </div>

        {/* Main Content */}
        <div className="w-full max-w-md">
          <div className="bg-background-primary rounded-2xl shadow-2xl overflow-hidden border border-border-primary">
            <div className="flex flex-col min-h-[500px]">
              {/* Form Section */}
              <div className="flex-1 flex items-center justify-center p-8 lg:p-12 bg-gradient-to-br from-background-secondary to-primary-50">
                <form
                  onSubmit={handleForgotPassword}
                  className="w-full space-y-6"
                >
                  {/* Back to Login Link */}
                  <div className="mb-6">
                    <Link
                      href="/auth/login"
                      className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back to Login
                    </Link>
                  </div>

                  {/* Form Header */}
                  <div className="text-center mb-8">
                    <div className="flex items-center justify-center mb-6">
                      <div className="p-4 bg-primary-100 rounded-2xl">
                        <Mail className="text-primary-600" size={32} />
                      </div>
                    </div>
                    <h2 className="text-4xl font-bold text-primary-700 mb-2">
                      Forgot Password?
                    </h2>
                    <p className="text-text-secondary">
                      No worries! Enter your email address and we'll send you instructions to reset your password.
                    </p>
                  </div>

                  {!success ? (
                    <>
                      {/* Email Input */}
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
                          "Sending..."
                        ) : (
                          <div className="flex items-center justify-center space-x-2">
                            <Send className="w-5 h-5" />
                            <span>Send Reset Link</span>
                          </div>
                        )}
                      </Buttons>
                    </>
                  ) : (
                    <div className="space-y-6">
                      {/* Success Message */}
                      <div className="bg-success/10 border border-success/20 rounded-lg p-6 animate-in slide-in-from-top-2 duration-300">
                        <div className="flex items-start">
                          <CheckCircle className="w-6 h-6 text-success mr-4 mt-0.5 flex-shrink-0" />
                          <div className="flex-1">
                            <h3 className="text-success font-semibold text-lg mb-2">
                              Check Your Email
                            </h3>
                            <p className="text-text-secondary text-sm mb-4">
                              We've sent a password reset link to:
                            </p>
                            <p className="text-primary-700 font-medium break-all mb-4">
                              {email}
                            </p>
                            <div className="text-sm text-text-secondary space-y-1">
                              <p>• Click the link in the email to reset your password</p>
                              <p>• The link will expire in 1 hour</p>
                              <p>• Check your spam folder if you don't see it</p>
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
                        Back to Login
                      </Buttons>

                      {/* Didn't receive email */}
                      <div className="text-center pt-4">
                        <p className="text-text-secondary text-sm mb-4">
                          Didn't receive the email?
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSuccess(false);
                            setError(null);
                          }}
                          className="text-primary-600 hover:text-primary-700 font-medium hover:underline transition-colors"
                        >
                          Try again
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>

          {/* Additional Help */}
          {!success && (
            <div className="mt-6 text-center">
              <p className="text-text-secondary text-sm">
                Remember your password?{" "}
                <Link
                  href="/auth/login"
                  className="text-primary-600 hover:text-primary-700 font-medium hover:underline transition-colors"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

