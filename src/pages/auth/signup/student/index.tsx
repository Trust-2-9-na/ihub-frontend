"use client";
import React, { useState } from "react";
import Navbar from '../../../../components/navbar/Navbar';
import { TextInput, EmailInput, PasswordInput } from "../../../../components/inputs";
import Spinner from "../../../../components/spinners/Spinners";
import GoogleLoginButton from "../../../../components/buttons/GoogleLoginButton";
import { useRouter } from "next/router";
import { signupStudent } from "../../../../lib/api";
import { useAuth } from '../../../../context/AuthContext';
import { getDashboardPath } from "../../../../lib/utils/dashboard";
import { Buttons } from '../../../../components/buttons/index';
import { useFeedback } from '../../../../hooks/useFeedback';
import Link from "next/link";
import { GraduationCap, ArrowLeft, CheckCircle } from "lucide-react";

export default function StudentSignup() {
  const router = useRouter();
  const { login } = useAuth();
  const { showWarning, showSuccess } = useFeedback();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [school, setSchool] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const handleGoogleSuccess = () => {
    setGoogleError(null);
    setError(null);
  };

  const handleGoogleError = (error: string) => {
    setGoogleError(error);
    setError(null);
  };

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setGoogleError(null);

    // Basic validation
    if (!firstName || !lastName || !email || !password || !school) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      setLoading(false);
      return;
    }

    try {
      const response = await signupStudent({
        first_name: firstName,
        last_name: lastName,
        email,
        password,
        school,
        role: "student"
      });

      // Handle the actual backend response structure
      const { data } = response;

      // Simple validation - just check if we have data
      if (!data) {
        console.error("❌ No data in response:", response);
        throw new Error("Invalid response from server - no data");
      }

      // Store email for verification page
      const emailToStore = data.email || email;
      console.log("📧 Email to store:", emailToStore);
      localStorage.setItem('signup_email', emailToStore);

      // Show success feedback
      showSuccess("Account created", "Account has been created, verify email");

      // Redirect to email verification page after a short delay
      setTimeout(() => {
        console.log("🔄 Redirecting to verify email page...");
        router.push(`/auth/verify-email?email=${encodeURIComponent(emailToStore)}`);
      }, 1500);

    } catch (err: any) {
      // Check if it's the specific email exists error from backend
      if (err.status === "Email already exists" && err.status_code === 400) {
        showWarning("Signup failed", "Email already exists, Login");
        setError("");
      } else {
        setError(err.message || "Something went wrong");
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
          <p className="text-lg text-gray-600">Student Registration</p>
        </div>

        {/* Main Content */}
        <div className="w-full max-w-6xl">
          <div className="bg-background-primary rounded-2xl shadow-2xl overflow-hidden border border-border-primary">
            <div className="flex flex-col lg:flex-row min-h-[700px]">
              {/* Left Side - Form */}
              <div className="flex-1 flex items-center justify-center p-8 lg:p-12 bg-gradient-to-br from-background-secondary to-primary-50">
                <form
                  onSubmit={handleSignup}
                  className="w-full max-w-md space-y-6"
                >
                  {/* Form Header */}
                  <div className="text-center mb-8">
                    <div className="flex items-center justify-center mb-4">
                      <div className="p-3 bg-[#0C1E74] rounded-xl text-white mr-3">
                        <GraduationCap size={24} />
                      </div>
                      <h2 className="text-4xl font-bold text-[#0C1E74]">
                        Create Student Account
                      </h2>
                    </div>
                    <p className="text-gray-600">Join our innovation community</p>
                  </div>

                  {/* Form Fields */}
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <TextInput
                        label="First Name"
                        name="firstName"
                        placeholder="Enter your first name"
                        value={firstName}
                        onChange={setFirstName}
                        required
                      />
                      <TextInput
                        label="Last Name"
                        name="lastName"
                        placeholder="Enter your last name"
                        value={lastName}
                        onChange={setLastName}
                        required
                      />
                    </div>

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
                      showStrengthIndicator
                      minLength={6}
                      required
                    />

                    <TextInput
                      label="School/Institution"
                      name="school"
                      placeholder="Enter your school"
                      value={school}
                      onChange={setSchool}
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

                  {/* Submit Button */}
                  <Buttons
                    type="submit"
                    variant="contained"
                    color="add"
                    size="large"
                    fullWidth
                    loading={loading}
                    className="mt-6 bg-gradient-to-r from-[#0C1E74] to-[#0C1E74] hover:from-[#0A1A66] hover:to-[#0A1A66]"
                  >
                    {loading ? "Creating account..." : "Create Student Account"}
                  </Buttons>

                  {/* Login Link */}
                  <div className="text-center pt-4">
                    <p className="text-gray-600 text-sm">
                      Already have an account?{" "}
                      <Link
                        href="/auth/login"
                        className="text-[#0C1E74] hover:text-[#0A1A66] font-medium hover:underline transition-colors"
                      >
                        Sign in here
                      </Link>
                    </p>
                  </div>

                  {/* Divider */}
                  <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300" />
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
                    role="student"
                  />
                </form>
              </div>

              {/* Right Side - Illustration */}
              <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#0C1E74] to-[#0C1E74] items-center justify-center p-8">
                <div className="text-center text-white">
                  <img
                    src="/images/login-illustration-2.png"
                    alt="Student Registration Illustration"
                    className="max-w-full h-auto mb-6 drop-shadow-lg"
                    onError={(e) => {
                      console.log('Image failed to load:', e.currentTarget.src);
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <h3 className="text-2xl font-bold mb-4">Welcome, Future Innovator!</h3>
                  <p className="text-blue-100 text-lg leading-relaxed mb-6">
                    Join thousands of students who are already building the future through innovative projects and collaborative learning.
                  </p>
                  
                  {/* Benefits List */}
                  <div className="text-left space-y-3">
                    <div className="flex items-center">
                      <CheckCircle className="w-5 h-5 text-blue-200 mr-3" />
                      <span className="text-blue-100">Submit and manage project proposals</span>
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="w-5 h-5 text-blue-200 mr-3" />
                      <span className="text-blue-100">Get guidance from expert mentors</span>
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="w-5 h-5 text-blue-200 mr-3" />
                      <span className="text-blue-100">Track your learning progress</span>
                    </div>
                    <div className="flex items-center">
                      <CheckCircle className="w-5 h-5 text-blue-200 mr-3" />
                      <span className="text-blue-100">Collaborate with peers worldwide</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Back to Role Selection */}
          <div className="text-center mt-8">
            <Link
              href="/auth/signup"
              className="inline-flex items-center text-[#0C1E74] hover:text-[#0A1A66] font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to role selection
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}