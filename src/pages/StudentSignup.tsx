import React, { useState } from "react";
import FormField from "../components/Forms";
import Button from "../components/Buttons";
import Spinner from "../components/Spinner";

export default function StudentSignup() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [school, setSchool] = useState("");
  const [department, setDepartment] = useState("");
  const [program, setProgram] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      alert(`Signed up as Student: ${username} (${email})`);
      setLoading(false);
    }, 2000);
  };

  return (
    <form onSubmit={handleSignup} className="space-y-4">
      <FormField label="Username" name="username" type="text" value={username} onChange={e => setUsername(e.target.value)} />
      <FormField label="Email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
      <FormField label="Password" name="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
      <FormField label="School" name="school" type="text" value={school} onChange={e => setSchool(e.target.value)} />
      <FormField label="Department" name="department" type="text" value={department} onChange={e => setDepartment(e.target.value)} />
      <FormField label="Program" name="program" type="text" value={program} onChange={e => setProgram(e.target.value)} />
      <FormField label="Year of Study" name="yearOfStudy" type="number" value={yearOfStudy} onChange={e => setYearOfStudy(e.target.value)} />

      <Button type="submit" variant="primary" disabled={loading}>
        {loading ? <Spinner size={20} color="white" /> : "Sign Up"}
      </Button>
    </form>
  );
}
