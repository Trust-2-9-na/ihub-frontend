"use client";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/router";
import React, { useState } from "react";
import Navbar from "../../components/navbar/Navbar";
import Button from "../../components/buttons/Buttons";
import FormField from "../../components/forms/FormField";
import Spinner from "../../components/spinners/Spinners";
import GoogleLoginButton from "../../components/buttons/GoogleLoginButton";
import styles from "../../styles/pagesStyles/Login.module.css";
import clsx from "clsx";
import { login as apiLogin } from "../../lib/api";
import { getDashboardPath } from "../../lib/utils/dashboard";
import { decodeJWT, extractUserFromJWT, getJWTExpirationTime } from "../../lib/utils/jwtDecoder";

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
      const redirectPath = getDashboardPath(data.role.toLowerCase() as "student" | "mentor" | "supervisor" | "admin");
      setTimeout(() => {
        router.push(redirectPath);
      }, 100); // 100ms delay

    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`${styles.container} min-h-screen bg-purple-100 flex flex-col`}
    >
      <Navbar />

      <div className="flex flex-1 flex-col items-center justify-center px-4">
        <div className="w-full max-w-4xl text-center mb-6">
          <h1 className="text-4xl font-bold text-brand mt-2">Innovation Hub</h1>
        </div>
        <div className="flex w-full max-w-4xl bg-white rounded-lg shadow-xl overflow-hidden">
          <div className="flex flex-1">
            {/* Left Side - Form */}
            <div
              className={`${styles.center} w-full md:w-1/2 flex items-center justify-center p-8 bg-[#D7D7DA]`}
            >
              <form
                onSubmit={handleLogin}
                className={`${styles.form} w-full max-w-md animate-fade-in space-y-6`}
              >
                <h2
                  className={`${styles.heading} text-3xl font-bold text-blue-700`}
                >
                  Login
                </h2>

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
                    styles.loginButton
                  )}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner size={20} color="white" />
                      Logging in...
                    </>
                  ) : (
                    "Login"
                  )}
                </Button>

                <div className={`${styles.linkRow} text-center`}>
                  <a
                    href="/signup"
                    className={`${styles.link} text-blue-600 hover:underline text-sm`}
                  >
                    Don't have an account? Sign up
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

            {/* Right Side - Image */}
            <div className="hidden md:flex w-1/2 bg-blue-500 items-center justify-center">
              <img
                src="/images/login-illustration-2.png"
                alt="Login Illustration"
                className="max-w-[98%] h-auto"
                onError={(e) => {
                  console.log('Image failed to load:', e.currentTarget.src);
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
