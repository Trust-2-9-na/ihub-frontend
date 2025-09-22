import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Button from "../components/Buttons";
import FormField from "../components/Forms";
import styles from "../styles/pagesStyles/Signup.module.css";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    alert(`Signed up as: ${name} (${email})`);
  }

  return (
    <div className={styles.container}>
      <Navbar />
      <div className={styles.center}>
        <form onSubmit={handleSignup} className={styles.form}>
          <h2 className={styles.heading}>Sign Up</h2>
          <FormField
            label="Name"
            name="name"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <FormField
            label="Email"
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
          <Button type="submit" variant="primary" className={`w-full`}>
            Sign Up
          </Button>
          <div className={styles.linkRow}>
            <a href="/Login" className={styles.link}>
              Already have an account? Login
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}