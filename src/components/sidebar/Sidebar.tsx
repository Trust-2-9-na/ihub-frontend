import React, { useState } from "react";
import styles from "../../styles/componentStyles/Sidebar.module.css";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "../../context/AuthContext";
import PrivilegeGuard from "../guards/PrivilegeGuard";
import {
  Home,
  Folder,
  Settings,
  Users,
  FileText,
  Shield,
  UserCog,
  User,
  Menu,
  X,
  ClipboardList,
  Calendar,
} from "lucide-react";
import { JSX } from "react/jsx-runtime";

import { Buttons } from '../buttons';
type Role = "student" | "mentor" | "supervisor" | "admin";

type SidebarProps = {
  isOpen?: boolean;
  onClose?: () => void;
};

interface LinkItem {
  label: string;
  href: string;
  icon: JSX.Element;
  privilege?: string;
}

const roleLinks: Record<Role, LinkItem[]> = {
  student: [
    { label: "Home", href: "/dashboard/student", icon: <Home size={18} /> },
    { label: "Proposals", href: "/dashboard/student/proposals", icon: <ClipboardList size={18} /> },
    { label: "Projects", href: "/projects", icon: <Folder size={18} /> },
    { label: "Profile", href: "/profile", icon: <User size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
  mentor: [
    { label: "Dashboard", href: "/dashboard/mentor", icon: <Home size={18} /> },
    { label: "Assigned Students", href: "/dashboard/mentor/students", icon: <Users size={18} /> },
    { label: "Reports", href: "/reports", icon: <FileText size={18} /> },
    { label: "Profile", href: "/profile", icon: <User size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
  supervisor: [
    { label: "Overview", href: "/dashboard/supervisor", icon: <Home size={18} /> },
    { label: "My Cohorts", href: "/dashboard/supervisor/cohorts/view", icon: <Users size={18} /> },
    { label: "Review & Feedback", href: "/dashboard/supervisor/review-feedback", icon: <FileText size={18} /> },
    { label: "Manage Mentors", href: "/manage-mentors", icon: <UserCog size={18} /> },
    { label: "Profile", href: "/profile", icon: <User size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
  admin: [
    { label: "Admin Panel", href: "/dashboard/admin", icon: <Shield size={18} /> },
    { label: "Cohort Management", href: "/dashboard/admin/cohorts", icon: <Users size={18} />, privilege: "cohort_read" },
    { label: "User Management", href: "/dashboard/admin/users", icon: <UserCog size={18} />, privilege: "user_read" },
    { label: "Submission Windows", href: "/dashboard/admin/submission-windows", icon: <Calendar size={18} />, privilege: "submission_windows" },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
};

export default function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const router = useRouter();
  const { user } = useAuth();
  const currentPath = router.pathname;
  
  // Get user's role from auth context
  const userRole = user?.role as Role;
  const links = userRole ? roleLinks[userRole] : [];

  const handleLinkClick = () => {
    // Close sidebar on mobile when link is clicked
    if (onClose) {
      onClose();
    }
  };

  // Don't render sidebar if no user or no role
  if (!user || !userRole) {
    return null;
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className={styles.overlay}
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${isOpen ? styles.open : styles.closed}`}>
        {/* Mobile Header */}
        <div className={styles.mobileHeader}>
          <div className={styles.title}>Dashboard</div>
          <Buttons className={styles.closeButton}
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </Buttons>
        </div>

        {/* Desktop Title */}
        <div className={styles.desktopTitle}>Dashboard</div>

        {/* Navigation Links */}
        <nav className={styles.nav}>
          {links.map(({ label, href, icon, privilege }) => {
            const linkElement = (
              <Link key={href} href={href} onClick={handleLinkClick}>
                <span
                  className={`${styles.link} ${
                    currentPath === href ? styles.active : ""
                  }`}
                >
                  <span className={styles.icon}>{icon}</span>
                  <span className={styles.label}>{label}</span>
                </span>
              </Link>
            );

            // If privilege is specified, wrap with PrivilegeGuard
            if (privilege && userRole === 'admin') {
              return (
                <PrivilegeGuard key={href} privilegeId={privilege}>
                  {linkElement}
                </PrivilegeGuard>
              );
            }

            // Otherwise, render normally
            return linkElement;
          })}
        </nav>

        {/* User Info */}
        <div className={styles.userInfo}>
          <div className={styles.userAvatar}>
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className={styles.userDetails}>
            <div className={styles.username}>{user.username}</div>
            <div className={styles.userRole}>{userRole}</div>
          </div>
        </div>
      </aside>
    </>
  );
}