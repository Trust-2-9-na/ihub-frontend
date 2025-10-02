import React from "react";
import DashboardLayout from "../../src/layouts/DashboardLayout";
import Settings from "../../src/components/settings/Settings";
import RoleRedirect from "../../src/guards/RoleRedirect";

export default function SettingsPage() {
  return (
    <RoleRedirect allowedRoles={["student", "mentor", "supervisor", "admin"]}>
      <DashboardLayout>
        <Settings />
      </DashboardLayout>
    </RoleRedirect>
  );
}
