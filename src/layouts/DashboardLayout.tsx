import React, { ReactNode, useState } from "react";
import Navbar from "../components/navbar/Navbar";
import Sidebar from "../components/sidebar/Sidebar";
import SidebarToggle from "../components/sidebar/SidebarToggle";
import styles from "../styles/componentStyles/DashboardLayout.module.css";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className={styles.container}>
      {/* Navbar at the top */}
      <header>
        <Navbar />
      </header>

      {/* Main content area: sidebar + page content */}
      <div className={styles.mainContent}>
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

        {/* Main content */}
        <main className={styles.content}>
          {children}
        </main>
      </div>

      {/* Sticky Sidebar Toggle Button */}
      <SidebarToggle 
        onClick={toggleSidebar} 
        isVisible={!sidebarOpen} 
      />
    </div>
  );
}