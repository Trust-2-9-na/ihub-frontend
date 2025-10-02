import React, { useEffect } from "react";
import Navbar from "../src/components/navbar/Navbar";
import Link from "next/link";
import styles from "../src/styles/pagesStyles/Home.module.css";
import { useAuth } from "../src/context/AuthContext";
import { useRouter } from "next/router";
import { getDashboardPath } from "../src/lib/utils/dashboard";

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();

  // Auto-redirect logged-in users to their dashboard
  useEffect(() => {
    if (user) {
      const dashboardPath = getDashboardPath(user.role);
      router.replace(dashboardPath);
    }
  }, [user, router]);

  // Show loading state while redirecting
  if (user) {
    return (
      <div className={styles.container}>
        <Navbar />
        <main className={styles.main}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Redirecting to your dashboard...</p>
          </div>
        </main>
      </div>
    );
  }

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
        </div>
      </main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} Innovation Hub. All rights reserved.
      </footer>
    </div>
  );
}
