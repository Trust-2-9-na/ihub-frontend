import React, { useState } from "react";
import Navbar from "../../components/navbar/Navbar";
import Button from "../../components/buttons/Buttons";
import FormField from "../../components/forms/FormField"; 
import Spinner from "../../components/spinners/Spinners";
import styles from "../../styles/pagesStyles/Login.module.css";
import clsx from "clsx";
import { useRouter } from "next/navigation";


export default function SupervisorSignupPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [organization, setOrganization] = useState("");
  const [expertise, setExpertise] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    // fake async signup
    setTimeout(() => {
      console.log({
        username,
        email,
        password,
        department,
        organization,
        expertise,
        yearsOfExperience,
      });

      alert(`Signed up as Mentor: ${username} (${email})`);
      router.push("/login");
      setLoading(false);
    }, 2000);
  }
       

  return (
    <div className={`${styles.container} min-h-screen bg-purple-100 flex flex-col`}>
      <Navbar />

      <div className="flex flex-1 items-center justify-center px-4">
        <div className="flex w-full max-w-4xl bg-white rounded-lg shadow-xl overflow-hidden">
          <div className="flex flex-1">
            {/* Left Side - Form */}
            <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-[#D7D7DA]">
              <form
                onSubmit={handleSignup}
                className={`${styles.form} w-full max-w-md animate-fade-in space-y-6`}
              >
                <h2 className="text-3xl font-bold text-blue-700">Sign Up</h2>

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
              </form>
            </div>

            {/* Right Side - Image */}
            <div className="hidden md:flex w-1/2 bg-purple-200 items-center justify-center">
              <img
                src="/signup-illustration.png"
                alt="Signup Illustration"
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