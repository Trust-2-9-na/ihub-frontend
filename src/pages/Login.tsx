import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Button from "../components/Buttons";
import FormField from "../components/Forms";
import Spinner from "../components/Spinner";
import styles from "../styles/pagesStyles/Login.module.css";
import clsx from "clsx";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      alert(`Logged in as: ${email}`);
      setLoading(false);
    }, 2000);
  }

  return (
    <div className={`${styles.container} min-h-screen bg-purple-100 flex flex-col`}>

      <Navbar />

      <div className="flex flex-1 items-center justify-center px-4">
        <div className="flex w-full max-w-4xl bg-white rounded-lg shadow-xl overflow-hidden">
          {/* Left and Right sections go here */}

          <div className={`flex flex-1`}>
            {/* Left Side - Form */}
            <div className={`${styles.center} w-full md:w-1/2 flex items-center justify-center p-8 bg-white`}>
              <form
                onSubmit={handleLogin}
                className={`${styles.form} w-full max-w-md animate-fade-in space-y-6`}
              >
                <h2 className={`${styles.heading} text-3xl font-bold text-blue-700`}>Login</h2>

                <FormField
                  label="Email/username"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />

                <FormField
                  label="Password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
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
                  <a href="/Signup" className={`${styles.link} text-blue-600 hover:underline text-sm`}>
                    Don't have an account? Sign up
                  </a>
                </div>
              </form>
            </div>

            {/* Right Side - Image */}
            <div className={'hidden md:flex w-1/2 bg-purple-200 items-center justify-center'}>
              <img
                src="/login-illustration.png"
                alt="Login Illustration"
                className="max-w-[80%] h-auto opacity-0 animate-fade-in"
                onLoad={e => e.currentTarget.classList.remove("opacity-0")}
              />
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}