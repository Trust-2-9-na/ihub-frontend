import React, { useEffect } from "react";
import Navbar from '../components/navbar/Navbar';
import Link from "next/link";
import styles from "../styles/pagesStyles/Home.module.css";
import { useAuth } from '../context/AuthContext';
import { useRouter } from "next/router";
import { getDashboardPath } from "../lib/utils/dashboard";

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();

  // Auto-redirect logged-in users to their dashboard
  useEffect(() => {
    if (user && typeof window !== 'undefined') {
      const dashboardPath = getDashboardPath(user.role, user.adminType);
      window.location.href = dashboardPath;
    }
  }, [user]);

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

          
          <div className={styles.buttonRow}>
            <Link href="/auth/login">
              <span>
                Login
              </span>
            </Link>

            <Link href="/auth/signup">
              <span>
                Sign Up
              </span>
            </Link>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} Innovation Hub. Powered by Infratel.
      </footer>
    </div>
  );
}
