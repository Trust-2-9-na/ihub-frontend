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
      <header>
        <Navbar />
      </header>

      <div className={styles.mainContent}>

        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

        <main className={styles.content}>
          {children}
        </main>

      </div>

     
      <SidebarToggle 
        onClick={toggleSidebar} 
        isVisible={!sidebarOpen} 
      />
    </div>
  );
}