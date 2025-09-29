import React, { useState } from "react";
import Navbar from "../../components/navbar/Navbar";
import Button from "../../components/buttons/Buttons";
import FormField from "../../components/forms/FormField"; 
import Spinner from "../../components/spinners/Spinners";
import GoogleLoginButton from "../../components/buttons/GoogleLoginButton";
import styles from "../../styles/pagesStyles/Login.module.css";
import clsx from "clsx";
import { useRouter } from "next/router";
import { signupStudent } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { getDashboardPath } from "../../lib/utils/dashboard";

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
        router.push("/login");
      }, 1000);

    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`${styles.container} min-h-screen bg-purple-100 flex flex-col`}>
      <Navbar />

      <div className="flex flex-1 flex-col items-center justify-center px-4">
        <div className="w-full max-w-2xl text-center mb-6">
          <h1 className="text-4xl font-bold text-brand mt-2">Innovation Hub</h1>
          <p className="text-lg text-gray-600 mt-2">Student Registration</p>
        </div>
       <div className="w-full bg-white rounded-lg shadow-xl overflow-hidden max-w-4xl mx-auto">
          <div className="w-full flex items-center justify-center p-8 bg-[#D7D7DA]">
              <form
                onSubmit={handleSignup}
                className={`${styles.form} w-full animate-fade-in space-y-6`}
              >
                <h2 className="text-3xl font-bold text-blue-700 text-center">Sign Up</h2>

                {/* Two-column grid for form fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                  <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-md border border-red-200">
                    {error}
                  </div>
                )}

                {googleError && (
                  <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-md border border-red-200">
                    {googleError}
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  className={clsx(
                    "w-full mt-4 transition flex items-center justify-center gap-2",
                    loading
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:scale-[1.02] active:scale-[0.98]",
                    styles.signupButton
                  )}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner size={20} color="white" />
                      Creating account...
                    </>
                  ) : (
                    "Sign Up"
                  )}
                </Button>

                <div className="text-center">
                  <a
                    href="/login"
                    className="text-blue-600 hover:underline text-sm"
                  >
                    Already have an account? Login
                  </a>
                </div>

                {/* Divider */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-[#D7D7DA] text-gray-500">Or continue with Google</span>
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
        </div>
      </div>
    </div>
  );
}