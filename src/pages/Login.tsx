import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Button from "../components/Buttons";
import FormField from "../components/Forms";
import styles from "../styles/pagesStyles/Login.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    alert(`Logged in as: ${email}`);
  }

  return (
    <div className={styles.container}>
      <Navbar />
      <div className={styles.center}>
        <form onSubmit={handleLogin} className={styles.form}>
          
          <h2 className={styles.heading}>Login</h2>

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

          <Button type="submit" variant="primary" className={`w-full ${styles.loginButton}`}>
            Login
          </Button>

          <div className={styles.linkRow}>
            <a href="/Signup" className={styles.link}>
              Don't have an account? Sign up
            </a>
          </div>

        </form>
      </div>
    </div>
  );
}