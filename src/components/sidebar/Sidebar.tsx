import React, { useState } from "react";

import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from '../../context/AuthContext';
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
  Star,
  Activity,
} from "lucide-react";
import { JSX } from "react/jsx-runtime";

import { Buttons } from '../buttons/index';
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
    { label: "My Cohorts", href: "/dashboard/student/cohorts", icon: <Users size={18} /> },
    { label: "Proposals", href: "/dashboard/student/proposals", icon: <ClipboardList size={18} /> },
    { label: "Projects", href: "/projects", icon: <Folder size={18} /> },
    { label: "Profile", href: "/profile", icon: <User size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
  mentor: [
    { label: "Dashboard", href: "/dashboard/mentor", icon: <Home size={18} /> },
    { label: "My Cohorts", href: "/dashboard/mentor/cohorts", icon: <Users size={18} /> },
    { label: "Assigned Students", href: "/dashboard/mentor/students", icon: <Users size={18} /> },
    { label: "Feedback", href: "/dashboard/mentor/feedback", icon: <Star size={18} /> },
    { label: "Reports", href: "/reports", icon: <FileText size={18} /> },
    { label: "Profile", href: "/profile", icon: <User size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
  supervisor: [
    { label: "Overview", href: "/dashboard/supervisor", icon: <Home size={18} /> },
    { label: "My Cohorts", href: "/dashboard/supervisor/cohorts", icon: <Users size={18} /> },
    { label: "Reviews", href: "/dashboard/supervisor/reviews", icon: <Star size={18} /> },
    { label: "Review & Feedback", href: "/dashboard/supervisor/review-feedback", icon: <FileText size={18} /> },
    { label: "Manage Mentors", href: "/manage-mentors", icon: <UserCog size={18} /> },
    { label: "Profile", href: "/profile", icon: <User size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
  admin: [
    { label: "Dashboard", href: "/dashboard/admin/system", icon: <Home size={18} /> },
    { label: "Dashboard", href: "/dashboard/admin/operations", icon: <Home size={18} /> },
    { label: "Users", href: "/dashboard/admin/system/users", icon: <UserCog size={18} />, privilege: "user_read" },
    { label: "Activity Logs", href: "/dashboard/admin/system/logs", icon: <Activity size={18} />, privilege: "system_admin_access" },
    { label: "Cohorts", href: "/dashboard/admin/operations/cohorts", icon: <Users size={18} />, privilege: "cohort_read" },
    { label: "Proposals", href: "/dashboard/admin/operations/proposals", icon: <ClipboardList size={18} />, privilege: "proposal_read" },
    { label: "Users", href: "/dashboard/admin/operations/users", icon: <UserCog size={18} />, privilege: "user_read" },
    { label: "Submission Windows", href: "/dashboard/admin/operations/submission-windows", icon: <Calendar size={18} />, privilege: "submission_windows" },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
};

export default function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const router = useRouter();
  const { user } = useAuth();
  const currentPath = router.pathname;
  
  
  // Get user's role from auth context
  const userRole = user?.role as Role;
  
  // Get appropriate links based on admin type
  const getAdminLinks = () => {
    if (userRole !== 'admin') return roleLinks[userRole] || [];
    
    const baseLinks = roleLinks[userRole] || [];
    
    // Filter links based on admin type
    if (user?.adminType === 'SystemAdmin') {
      // System Admin: User management (CRUD) and activity logs
      return baseLinks.filter(link => 
        link.href === '/dashboard/admin' ||
        link.href === '/dashboard/admin/system' ||
        link.href === '/dashboard/admin/system/users' ||
        link.href === '/dashboard/admin/system/logs' ||
        link.href === '/settings'
      );
    } else if (user?.adminType === 'OpsAdmin') {
      // Operations Admin: Full cohort management, proposal management, submission windows management, user viewing
      return baseLinks.filter(link => 
        link.href === '/dashboard/admin' ||
        link.href === '/dashboard/admin/operations' ||
        link.href === '/dashboard/admin/operations/users' ||
        link.href === '/dashboard/admin/operations/cohorts' ||
        link.href === '/dashboard/admin/operations/proposals' ||
        link.href === '/dashboard/admin/operations/submission-windows' ||
        link.href === '/settings'
      );
    }
    
    // Default admin links
    return baseLinks;
  };
  
  const links = getAdminLinks();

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
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-screen w-64 bg-background-primary border-r border-border-primary z-50 transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 lg:static lg:z-auto flex flex-col`}>




        {/* Mobile Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-primary lg:hidden">
          <div className="text-lg font-semibold text-text-primary">Dashboard</div>
          <Buttons 
            variant="text"
            size="small"
            className="p-2 text-text-secondary hover:text-text-primary"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </Buttons>
        </div>



        {/* Desktop Title */}
        <div className="hidden lg:block p-6 border-b border-border-primary">
          <h2 className="text-xl font-semibold text-text-primary">Dashboard</h2>
        </div>




        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-2">
          {links.map(({ label, href, icon, privilege }) => {
            const linkElement = (
              <Link key={href} href={href} onClick={handleLinkClick}>
                <span
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors-fast ${
                    currentPath === href 
                      ? 'text-white' 
                      : 'text-text-secondary hover:text-text-primary hover:bg-background-secondary'
                  }`}
                  style={{
                    backgroundColor: currentPath === href ? '#0C1E74' : undefined
                  }}
                >
                  <span className="flex-shrink-0">{icon}</span>
                  <span className="truncate">{label}</span>
                </span>
              </Link>
            );

            // If privilege is specified, wrap with PrivilegeGuard
            if (privilege && userRole === 'admin') {
              // System Admin has full access to system pages
              if (user?.adminType === 'SystemAdmin') {
                // System Admin has access to system pages
                if (href.includes('/system/')) {
                  return linkElement;
                }
                
                // For operations pages, use PrivilegeGuard
                return (
                  <PrivilegeGuard key={href} privilegeId={privilege}>
                    {linkElement}
                  </PrivilegeGuard>
                );
              }
              
              // Operations Admin has access to operations pages
              if (user?.adminType === 'OpsAdmin') {
                // Operations Admin has access to operations pages
                if (href.includes('/operations/')) {
                  return linkElement;
                }
                
                // For system pages, use PrivilegeGuard
                return (
                  <PrivilegeGuard key={href} privilegeId={privilege}>
                    {linkElement}
                  </PrivilegeGuard>
                );
              }
              
              // Default privilege check for unknown admin types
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
        <div className="p-4 border-t border-border-primary">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-text-primary truncate">{user.username}</div>
              <div className="text-xs text-text-secondary capitalize">{userRole}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
