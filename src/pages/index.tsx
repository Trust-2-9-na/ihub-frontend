import React from "react";
import Navbar from "../components/navbar/Navbar";
import Link from "next/link";
import styles from "../styles/pagesStyles/Home.module.css";

export default function HomePage() {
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

          <div className={styles.buttonRow}>
            <Link href="/login/Login">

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

            <Link href="/SupervisorSignup">
              <span>
                Supervisor
              </span>
            </Link>
            
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} Innovation Hub. All rights reserved.
      </footer>
    </div>
  );
}