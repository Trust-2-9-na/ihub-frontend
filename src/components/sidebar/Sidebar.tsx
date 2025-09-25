import React from "react";
import styles from "../../styles/componentStyles/Sidebar.module.css";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  Home,
  Folder,
  Settings,
  Users,
  FileText,
  Shield,
  UserCog,
} from "lucide-react";
import { JSX } from "react/jsx-runtime";

type Role = "student" | "mentor" | "supervisor" | "admin";

type SidebarProps = {
  role?: Role;
  active?: string;
};

const roleLinks: Record<Role, { label: string; href: string; icon: JSX.Element }[]> = {
  student: [
    { label: "Home", href: "/dashboard/student", icon: <Home size={18} /> },
    { label: "Projects", href: "/projects", icon: <Folder size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
  mentor: [
    { label: "Cohorts", href: "/dashboard/mentor", icon: <Users size={18} /> },
    { label: "Reports", href: "/reports", icon: <FileText size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
  supervisor: [
    { label: "Overview", href: "/dashboard/supervisor", icon: <Home size={18} /> },
    { label: "Manage Mentors", href: "/manage-mentors", icon: <Users size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
  admin: [
    { label: "Admin Panel", href: "/dashboard/admin", icon: <Shield size={18} /> },
    { label: "User Management", href: "/admin/users", icon: <UserCog size={18} /> },
    { label: "Settings", href: "/settings", icon: <Settings size={18} /> },
  ],
};

export default function Sidebar({ role, active }: SidebarProps) {
  const router = useRouter();
  const currentPath = router.pathname;
  const links = role ? roleLinks[role] : [];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.title}>Dashboard</div>
      {links.map(({ label, href, icon }) => (
        <Link key={href} href={href}>
          <span
            className={`${styles.link} ${
              currentPath === href || active === href ? styles.active : ""
            } flex items-center gap-2`}
          >
            {icon}
            {label}
          </span>
        </Link>
      ))}
    </aside>
  );
}