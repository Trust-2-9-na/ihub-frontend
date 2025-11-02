import React, { ReactNode, useState } from "react";
import Navbar from '../components/navbar/Navbar';
import Sidebar from '../components/sidebar/Sidebar';
import SidebarToggle from '../components/sidebar/SidebarToggle';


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
    <div className="min-h-screen bg-background-primary">
      <header>
        <Navbar />
      </header>

      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

        <main className="flex-1 lg:ml-0 transition-all duration-300 ease-in-out">
          {children}
        </main>
      </div>

      <SidebarToggle 
        onClick={toggleSidebar} 
        isVisible={!sidebarOpen} 
        className="lg:hidden"
      />
    </div>
  );
}
