import React from "react";
import Navbar from "../components/navbar/Navbar";
import Link from "next/link";
import styles from "../styles/pagesStyles/Home.module.css";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className={styles.container}>
      <Navbar />

      <main className={styles.main}>
        <div>
          <h1 className={styles.heading}>
            Welcome to Innovation Hub
          </h1>
          <p className={styles.subheading}>
            Collaborate, learn, and grow with cohorts of innovators.
          </p>

          {/* Show login/signup buttons only when user is not logged in */}
          {!user && (
            <div className={styles.buttonRow}>
              <Link href="/login">
                <span>
                  {/* Use your Buttons component here if you want consistent styling */}
                  Login
                </span>
              </Link>

              <Link href="/signup/StudentSignup">
                <span>
                  Student
                </span>
              </Link>

              <Link href="/signup/MentorSignup">
                <span>
                  Mentor
                </span>
              </Link>

              <Link href="/signup/SupervisorSignup">
                <span>
                  Supervisor
                </span>
              </Link>
            </div>
          )}

          {/* Show welcome message and dashboard link when user is logged in */}
          {user && (
            <div className={styles.buttonRow}>
              <h2 className={styles.welcomeMessage}>
                Welcome back, {user.username}!
              </h2>
              <p className={styles.roleText}>
                You are logged in as: <span className={styles.role}>{user.role}</span>
              </p>
              <Link href={`/dashboard/${user.role.toLowerCase()}`}>
                <span>
                  Go to Dashboard
                </span>
              </Link>
            </div>
          )}
        </div>
      </main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} Innovation Hub. All rights reserved.
      </footer>
    </div>
  );
}