// student/index.tsx
import React from "react";
import DashboardLayout from '../../../layouts/DashboardLayout';
import RoleRedirect from '../../../guards/RoleRedirect';
import { StudentHeader, QuickActions, RecentActivity, Overview, MyCohorts } from "../../../sections/student";

export default function StudentDashboard() {
  return (
    <RoleRedirect allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="space-y-6 p-6">
          <StudentHeader />
          <QuickActions />
          <RecentActivity />
          <Overview />
          <MyCohorts />
        </div>
      </DashboardLayout>
    </RoleRedirect>
  );
}
