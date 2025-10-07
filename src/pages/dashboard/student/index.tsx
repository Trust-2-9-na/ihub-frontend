// student/index.tsx
import React from "react";
import DashboardLayout from "../../../layouts/DashboardLayout";
import ProtectedRoute from "../../../guards/ProtectedRoute";
import { useAuth } from "../../../context/AuthContext";
import { useCohortManagement } from "../../../hooks/useCohortManagement";
import { FileText, BookOpen, Users, BarChart3, Clock, CheckCircle } from "lucide-react";
import Link from "next/link";
import CohortList from "../../../components/cohort/CohortList";
import styles from "../../../styles/pagesStyles/StudentDashboard.module.css";

export default function StudentDashboard() {
  const { user } = useAuth();
  const { cohorts, loading: cohortsLoading, error: cohortsError } = useCohortManagement();

  const handleViewCohortDetails = (cohort: any) => {
    // Navigate to cohort details page
    window.location.href = `/dashboard/student/cohort/${cohort.id}`;
  };
  const quickActions = [
    {
      title: "Submit Application",
      description: "Submit your project proposal for review",
      icon: FileText,
      href: "/dashboard/student/application",
      color: "blue",
      status: "available"
    },
    {
      title: "Submit Proposals",
      description: "Submit your research proposals to available windows",
      icon: BookOpen,
      href: "/dashboard/student/proposals",
      color: "green",
      status: "available"
    },
    {
      title: "My Submissions",
      description: "View your submitted proposals and their status",
      icon: FileText,
      href: "/dashboard/student/submitted-proposals",
      color: "indigo",
      status: "available"
    },
    {
      title: "My Drafts",
      description: "Manage and submit your draft proposals",
      icon: Clock,
      href: "/dashboard/student/drafts",
      color: "yellow",
      status: "available"
    },
    {
      title: "My Projects",
      description: "Manage your approved projects",
      icon: BarChart3,
      href: "/dashboard/student/projects",
      color: "purple",
      status: "coming-soon"
    },
    {
      title: "Team Members",
      description: "Connect with other students",
      icon: Users,
      href: "/dashboard/student/team",
      color: "orange",
      status: "coming-soon"
    },
    {
      title: "Cohort Details",
      description: "View your cohort members, mentors, and supervisors",
      icon: Users,
      href: "/dashboard/student/cohort/1", // This will be dynamic based on user's cohort
      color: "teal",
      status: "available"
    }
  ];

  const recentActivity = [
    {
      title: "Application Submitted",
      description: "Project proposal for AI Research submitted",
      time: "2 hours ago",
      status: "pending"
    },
    {
      title: "Draft Saved",
      description: "Machine Learning project draft saved",
      time: "1 day ago",
      status: "draft"
    }
  ];

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <DashboardLayout>
        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>Welcome back, {user?.username || 'Student'}!</h1>
              <p className={styles.subtitle}>
                Manage your projects and applications from your dashboard
              </p>
            </div>
            <div className={styles.headerActions}>
              <Link href="/dashboard/student/application" className={styles.primaryButton}>
                <FileText size={20} />
                New Application
              </Link>
            </div>
          </div>

          {/* Quick Actions */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Quick Actions</h2>
            <div className={styles.actionsGrid}>
              {quickActions.map((action, index) => (
                <Link
                  key={index}
                  href={action.status === "available" ? action.href : "#"}
                  className={`${styles.actionCard} ${styles[action.color]} ${action.status === "coming-soon" ? styles.disabled : ""}`}
                >
                  <div className={styles.actionIcon}>
                    <action.icon size={24} />
                  </div>
                  <div className={styles.actionContent}>
                    <h3 className={styles.actionTitle}>{action.title}</h3>
                    <p className={styles.actionDescription}>{action.description}</p>
                    {action.status === "coming-soon" && (
                      <span className={styles.comingSoon}>Coming Soon</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Recent Activity</h2>
            <div className={styles.activityList}>
              {recentActivity.map((activity, index) => (
                <div key={index} className={styles.activityItem}>
                  <div className={styles.activityIcon}>
                    {activity.status === "pending" ? (
                      <Clock size={16} className={styles.pending} />
                    ) : (
                      <CheckCircle size={16} className={styles.draft} />
                    )}
                  </div>
                  <div className={styles.activityContent}>
                    <h4 className={styles.activityTitle}>{activity.title}</h4>
                    <p className={styles.activityDescription}>{activity.description}</p>
                    <span className={styles.activityTime}>{activity.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Overview */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Overview</h2>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>
                  <FileText size={20} />
                </div>
                <div className={styles.statContent}>
                  <h3 className={styles.statNumber}>2</h3>
                  <p className={styles.statLabel}>Applications</p>
                </div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>
                  <CheckCircle size={20} />
                </div>
                <div className={styles.statContent}>
                  <h3 className={styles.statNumber}>1</h3>
                  <p className={styles.statLabel}>Approved</p>
                </div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>
                  <Clock size={20} />
                </div>
                <div className={styles.statContent}>
                  <h3 className={styles.statNumber}>1</h3>
                  <p className={styles.statLabel}>Pending</p>
                </div>
              </div>
            </div>
          </div>

          {/* My Cohorts */}
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>My Cohorts</h2>
            {cohortsError && (
              <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error</h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>{cohortsError}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <CohortList 
              cohorts={cohorts} 
              loading={cohortsLoading} 
              onViewDetails={handleViewCohortDetails}
            />
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
