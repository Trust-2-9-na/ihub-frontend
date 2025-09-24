import React from "react";
import styles from "../../styles/componentStyles/Sidebar.module.css";
import Link from "next/link";


type SidebarProps = {
  active?: string;
};

export default function Sidebar({ active }: SidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.title}>Dashboard</div>
      <a
        href="/dashboard"
        className={`${styles.link} ${active === "dashboard" ? styles.active : ""}`}
      >
        Home
      </a>
      <a
        href="/projects"
        className={`${styles.link} ${active === "projects" ? styles.active : ""}`}
      >
        Projects
      </a>
      <a
        href="/settings"
        className={`${styles.link} ${active === "settings" ? styles.active : ""}`}
      >
        Settings
      </a>
    </aside>
  );
}