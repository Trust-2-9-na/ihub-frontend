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

  const yearOptions = [
    { value: "1st Year", label: "1st Year" },
    { value: "2nd Year", label: "2nd Year" },
    { value: "3rd Year", label: "3rd Year" },
    { value: "4th Year", label: "4th Year" },
    { value: "5th Year", label: "5th Year" },
    { value: "Graduate", label: "Graduate" },
  ];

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
      // Backend returns: { data: { email, profile_id, user_id, username }, status, status_code }
      const { data } = response;

      // More flexible validation - check if we have a successful response
      if (!data) {
        console.error("❌ No data in response:", response);
        throw new Error("Invalid response from server - no data");
      }

      // Check if we have the essential fields
      if (!data.email && !data.user_id) {
        console.error("❌ Missing essential fields in data:", data);
        throw new Error("Invalid response from server - missing essential fields");
      }


      
      // Store email for verification page
      const emailToStore = data.email || email; // Use data.email if available, fallback to form email
      localStorage.setItem('signup_email', emailToStore);

      // Show success feedback
      showSuccess("Account created", "Account has been created, verify email");

      // Redirect to email verification page after a short delay
      setTimeout(() => {
        console.log("Redirecting to email verification page...");
        router.push(`/auth/verify-email?email=${encodeURIComponent(emailToStore)}`);
      }, 1500); // 1.5 second delay to show the feedback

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
    <div className="signup-page signup-page--student">
      <Navbar />

      <div className="signup-container">
        <div className="signup-form-wrapper">
          {/* Header */}
          <div className="signup-header">
            <h1 className="signup-title">Innovation Hub</h1>
            <p className="signup-subtitle">Student Registration</p>
          </div>

          {/* Form Card */}
          <div className="signup-card">
            <div className="signup-card-header">
              <h2 className="signup-form-title">Create Student Account</h2>
              <p className="signup-form-description">Join our innovation community</p>
            </div>

            <form onSubmit={handleSignup} className="signup-form">
              <div className="signup-form-fields">
                <div className="signup-form-row">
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
                  label="Email"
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
                  label="School"
                  name="school"
                  placeholder="Enter your school"
                  value={school}
                  onChange={setSchool}
                  required
                />
              </div>

              {/* Error Messages */}
              {error && (
                <div className="signup-error">
                  <svg className="signup-error-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="signup-error-text">{error}</span>
                </div>
              )}

              {googleError && (
                <div className="signup-error">
                  <svg className="signup-error-icon" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="signup-error-text">{googleError}</span>
                </div>
              )}

              {/* Submit Button */}
              <div className="signup-button-section">
                <Buttons 
                  type="submit"
                  className="signup-submit-button signup-submit-button--student"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="signup-loading-content">
                      <Spinner size={20} color="white" />
                      <span>Creating account...</span>
                    </div>
                  ) : (
                    "Create Account"
                  )}
                </Buttons>

                {/* Login Link */}
                <div className="signup-login-link signup-login-link--student">
                  <a href="/auth/login">
                    Already have an account? Login
                  </a>
                </div>

                {/* Divider */}
                <div className="signup-divider">
                  <div className="signup-divider-line">
                    <div></div>
                  </div>
                  <div className="signup-divider-text">
                    <span>Or continue with Google</span>
                  </div>
                </div>

                {/* Google Login Button */}
                <GoogleLoginButton
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  className="signup-google-button"
                  size="lg"
                />
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
