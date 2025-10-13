import React, { useState } from "react";
import Navbar from '../../../../components/navbar/Navbar';
import FormField from "../../../../components/forms/FormField"; 
import Spinner from "../../../../components/spinners/Spinners";
import GoogleLoginButton from "../../../../components/buttons/GoogleLoginButton";
import styles from "../../../../styles/pagesStyles/Signup.module.css";
import clsx from "clsx";
import { useRouter } from "next/router";
import { signupSupervisor } from "../../../../lib/api";

import { Buttons } from '../../../../components/buttons/index';
export default function SupervisorSignup() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [organization, setOrganization] = useState("");
  const [expertise, setExpertise] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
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
    if (!username || !email || !password || !department || !organization || !expertise || !yearsOfExperience) {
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
      const response = await signupSupervisor({
        username,
        email,
        password,
        department,
        organization,
        expertise,
        yearsOfExperience,
        role: "supervisor"
      });

      // Handle the actual backend response structure
      // Backend returns: { data: { email, profile_id, user_id, username }, status, status_code }
      const { data } = response;

      // Validate response structure
      if (!data || !data.email || !data.username) {
        throw new Error("Invalid response from server");
      }

      console.log("Supervisor signup successful:", data);

      // Show success message and redirect to login
      alert(`Supervisor account created successfully! Please login with your credentials.`);
      
      // Redirect to login page
      setTimeout(() => {
        router.push("/auth/login");
      }, 1000);

    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }
       

  return (
    <div className={styles.container}>
      <Navbar />

      <div className={styles.header}>
        <h1 className={styles.title}>Innovation Hub</h1>
        <p className={styles.subtitle}>Supervisor Registration</p>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Create Supervisor Account</h2>
          </div>
          
          <div className={styles.formContainer}>
            <form onSubmit={handleSignup} className={styles.form}>
              <div className={styles.formGrid}>
                  <FormField
                    label="Username"
                    name="username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />

                  <FormField
                    label="Email"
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

                  <FormField
                    label="Department"
                    name="department"
                    type="text"
                    placeholder="Enter your department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />

                  <FormField
                    label="Organization"
                    name="organization"
                    type="text"
                    placeholder="Enter your organization"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                  />

                  <FormField
                    label="Expertise"
                    name="expertise"
                    type="text"
                    placeholder="e.g. Web Development, Data Science"
                    value={expertise}
                    onChange={(e) => setExpertise(e.target.value)}
                  />

                  <FormField
                    label="Years of Experience"
                    name="yearsOfExperience"
                    type="text"
                    placeholder="Enter your years of experience"
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(e.target.value)}
                  />
              </div>

              {error && (
                <div className={styles.errorMessage}>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {error}
                </div>
              )}

              {googleError && (
                <div className={styles.errorMessage}>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {googleError}
                </div>
              )}

              <div className={styles.buttonContainer}>
                <Buttons type="submit"
                  className={styles.signupButton}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner size={20} color="white" />
                      Creating account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Buttons>

                <div className={styles.loginLink}>
                  <a href="/auth/login">
                    Already have an account? Login
                  </a>
                </div>

                <div className={styles.divider}>
                  <span className={styles.dividerText}>Or continue with Google</span>
                </div>

                <GoogleLoginButton
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  className={styles.googleButton}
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