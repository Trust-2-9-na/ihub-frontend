import React, { useState } from "react";
import Navbar from '../../../../components/navbar/Navbar';
import FormField from "../../../../components/forms/FormField"; 
import Spinner from "../../../../components/spinners/Spinners";
import GoogleLoginButton from "../../../../components/buttons/GoogleLoginButton";
import styles from "../../../../styles/pagesStyles/Signup.module.css";
import clsx from "clsx";
import { useRouter } from "next/router";
import { signupStudent } from "../../../../lib/api";
import { useAuth } from '../../../../context/AuthContext.tsx';
import { getDashboardPath } from "../../../../lib/utils/dashboard";
import { Buttons } from '../../../../components/buttons/index';
export default function StudentSignup() {
  const router = useRouter();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [school, setSchool] = useState("");
  const [program, setProgram] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [department, setDepartment] = useState("");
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
    if (!username || !email || !password || !school || !program || !yearOfStudy || !department) {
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
        username,
        email,
        password,
        school,
        program,
        yearOfStudy,
        department,
        role: "student"
      });

      // Handle the actual backend response structure
      // Backend returns: { data: { email, profile_id, user_id, username }, status, status_code }
      const { data } = response;

      // Validate response structure
      if (!data || !data.email || !data.username) {
        throw new Error("Invalid response from server");
      }

      console.log("Student signup successful:", data);

      // Show success message and redirect to login
      alert(`Student account created successfully! Please login with your credentials.`);
      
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
        <p className={styles.subtitle}>Student Registration</p>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Create Student Account</h2>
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
                    label="School"
                    name="school"
                    type="text"
                    placeholder="Enter your school"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                  />

                  <FormField
                    label="Program"
                    name="program"
                    type="text"
                    placeholder="Enter your program"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                  />

                  <FormField
                    label="Year of Study"
                    name="yearOfStudy"
                    type="text"
                    placeholder="e.g. 2nd Year"
                    value={yearOfStudy}
                    onChange={(e) => setYearOfStudy(e.target.value)}
                  />

                  <FormField
                    label="Department"
                    name="department"
                    type="text"
                    placeholder="Enter your department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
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