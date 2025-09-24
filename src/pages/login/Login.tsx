"use client";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/router";
import React, { useState } from "react";
import Navbar from "../../components/navbar/Navbar";
import Button from "../../components/buttons/Buttons";
import FormField from "../../components/forms/FormField";
import Spinner from "../../components/spinners/Spinners";
import styles from "../../styles/pagesStyles/Login.module.css";
import clsx from "clsx";


export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    console.log("Login form submitted")
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("http://localhost:9000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        console.log("Login failed");
        alert("Login failed");
        throw new Error("Login failed");
      }


      const data = await res.json();

      // Example response from Go backend:
      // { token: "...", user: { id, username, email, role } }

      login(data.token, data.user);

      alert("Login successful!");
      console.log("Login successful:", data);

      // Redirect to dashboard after a short delay
      setTimeout(() => {
        router.push("/Dashboard");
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

      <div className="flex flex-1 items-center justify-center px-4">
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
                    href="/Signup"
                    className={`${styles.link} text-blue-600 hover:underline text-sm`}
                  >
                    Don't have an account? Sign up
                  </a>
                </div>
              </form>
            </div>

            {/* Right Side - Image */}
            <div className="hidden md:flex w-1/2 bg-purple-200 items-center justify-center">
              <img
                src="/login-illustration.png"
                alt="Login Illustration"
                className="max-w-[80%] h-auto opacity-0 animate-fade-in"
                onLoad={(e) => e.currentTarget.classList.remove("opacity-0")}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
