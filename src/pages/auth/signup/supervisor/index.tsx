import React, { useState } from "react";
import Navbar from '../../../../components/navbar/Navbar';
import { TextInput, EmailInput, PasswordInput } from "../../../../components/inputs";
import Spinner from "../../../../components/spinners/Spinners";
import GoogleLoginButton from "../../../../components/buttons/GoogleLoginButton";
import { useRouter } from "next/router";
import { signupSupervisor } from "../../../../lib/api";
import { Buttons } from '../../../../components/buttons/index';
import { useFeedback } from '../../../../hooks/useFeedback';





export default function SupervisorSignup() {
  const router = useRouter();
  const { showWarning, showSuccess } = useFeedback();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organization, setOrganization] = useState("");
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
  
    // 🔍 Basic validation
    if (!firstName || !lastName || !email || !password || !organization) {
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
      // 🧑‍💼 Send signup request using the new unified API
      const res = await signupSupervisor({
        first_name: firstName,
        last_name: lastName,
        email,
        password,
        organization,
      });
  
       // ✅ Destructure backend response
       const { data, message, status } = res;
       console.log("🔍 Raw API response:", res);

       // Simple validation - just check if we have data
       if (!data) {
         console.error("❌ No data in response:", res);
         throw new Error("Invalid response from server - no data");
       }

       // Log the data for debugging
       console.log("🔍 Response data:", data);
       console.log("🔍 Data keys:", Object.keys(data));
  
      console.log("✅ Supervisor signup successful:", data);
  
      // 🎉 Show success notification
      showSuccess("Account created", message || "Please verify your email.");
  
       // 💾 Save email locally (for the verify-email screen)
       const emailToStore = data.email || email; // Use data.email if available, fallback to form email
       console.log("📧 Email to store:", emailToStore);
       localStorage.setItem("signup_email", emailToStore);

       // ⏳ Redirect to verify email page
       setTimeout(() => {
         console.log("🔄 Redirecting to verify email page...");
         router.push(`/auth/verify-email?email=${encodeURIComponent(emailToStore)}`);
       }, 1000);
  
    } catch (err: any) {
      console.error("Signup error:", err);
  
      // ⚠️ Handle specific backend errors
      if (err.status === 400 && err.message === "Email already exists") {
        showWarning("Signup failed", "Email already exists, please log in instead.");
        setError("");
      } else if (err.status === 500) {
        setError("Server error. Please try again later.");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
  
    } finally {
      setLoading(false);
    }
  }
  


  return (
    <div className="signup-page signup-page--supervisor">
      <Navbar />

      <div className="signup-container">
        <div className="signup-form-wrapper">
          {/* Header */}
          <div className="signup-header">
            <h1 className="signup-title">Innovation Hub</h1>
            <p className="signup-subtitle">Supervisor Registration</p>
          </div>

          {/* Form Card */}
          <div className="signup-card">
            <div className="signup-card-header">
              <h2 className="signup-form-title">Create Supervisor Account</h2>
              <p className="signup-form-description">Guide and oversee student projects</p>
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
                  label="Organization"
                  name="organization"
                  placeholder="Enter your organization"
                  value={organization}
                  onChange={setOrganization}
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
                  className="signup-submit-button signup-submit-button--supervisor"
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
                <div className="signup-login-link signup-login-link--supervisor">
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
