import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Button from "../components/Buttons";
import FormField from "../components/Forms";
import Spinner from "../components/Spinner";
import styles from "../styles/pagesStyles/Signup.module.css";
import clsx from "clsx";

type Role = "Student" | "Mentor" | "Supervisor";

export default function SignupPage() {
  const [role, setRole] = useState<Role>("Student");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [school, setSchool] = useState("");
  const [department, setDepartment] = useState("");
  const [program, setProgram] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [organization, setOrganization] = useState("");
  const [expertise, setExpertise] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      alert(`Signed up as ${role}: ${username} (${email})`);
      setLoading(false);
    }, 2000);
  }

  return (
    <div className={styles.container}>
      <Navbar />
      <div className={styles.center}>
        <form onSubmit={handleSignup} className={styles.form}>
          <h2 className={styles.heading}>Sign Up</h2>

          {/* Role Selector */}
          <div className="mb-4">
            <label className="block mb-2 font-medium">Sign up as:</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full border rounded p-2"
            >
              <option value="Student">Student</option>
              <option value="Mentor">Mentor</option>
              <option value="Supervisor">Supervisor</option>
            </select>
          </div>

          {/* Common Fields */}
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

          {/* Student Fields */}
          {role === "Student" && (
            <>
              <FormField
                label="School"
                name="school"
                type="text"
                placeholder="Enter your school"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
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
                type="number"
                placeholder="Enter your year of study"
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
              />
            </>
          )}

          {/* Mentor Fields */}
          {role === "Mentor" && (
            <>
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
                placeholder="Enter your expertise"
                value={expertise}
                onChange={(e) => setExpertise(e.target.value)}
              />
              <FormField
                label="Years of Experience"
                name="yearsOfExperience"
                type="number"
                placeholder="Enter your years of experience"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
              />
            </>
          )}

          {/* Supervisor Fields */}
          {role === "Supervisor" && (
            <>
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
                placeholder="Enter your expertise"
                value={expertise}
                onChange={(e) => setExpertise(e.target.value)}
              />
              <FormField
                label="Years of Experience"
                name="yearsOfExperience"
                type="number"
                placeholder="Enter your years of experience"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
              />
            </>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            className={clsx(
              "w-full flex items-center justify-center gap-2 mt-4",
              loading ? "opacity-50 cursor-not-allowed" : "hover:scale-[1.02] active:scale-[0.98]"
            )}
            disabled={loading}
          >
            {loading ? <Spinner size={20} color="white" /> : "Sign Up"}
          </Button>
        </form>
      </div>
    </div>
  );
}
