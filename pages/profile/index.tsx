import React from "react";
import DashboardLayout from "../../src/layouts/DashboardLayout";
import UserProfile from "../../src/components/profile/UserProfile";
import RoleRedirect from "../../src/guards/RoleRedirect";

export default function ProfilePage() {
  return (
    <RoleRedirect allowedRoles={["student", "mentor", "supervisor", "admin"]}>
      <DashboardLayout>
        <UserProfile />
      </DashboardLayout>
    </RoleRedirect>
  );
}
