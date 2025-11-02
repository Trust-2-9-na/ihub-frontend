import React from "react";
import DashboardLayout from '../../layouts/DashboardLayout';
import { UserProfile } from '../../components/user';
import RoleRedirect from '../../guards/RoleRedirect';

export default function ProfilePage() {
  return (
    <RoleRedirect allowedRoles={["student", "mentor", "supervisor", "admin"]}>
      <DashboardLayout>
        <UserProfile />
      </DashboardLayout>
    </RoleRedirect>
  );
}
