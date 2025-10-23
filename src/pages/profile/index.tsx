import React from "react";
import DashboardLayout from '../../layouts/DashboardLayout';
import { UserProfile } from '../../components/user';
import RoleRedirect from '../../guards/RoleRedirect';

export default function ProfilePage() {
  return (
    <RoleRedirect allowedRoles={["student", "mentor", "supervisor", "admin"]}>
      <DashboardLayout>
        <UserProfile 
          autoRefresh={true}
          refreshInterval={30000} // Refresh every 30 seconds
        />
      </DashboardLayout>
    </RoleRedirect>
  );
}
