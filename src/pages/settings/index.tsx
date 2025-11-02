import React from "react";
import DashboardLayout from '../../layouts/DashboardLayout';
import Settings from '../../components/settings/Settings';
import RoleRedirect from '../../guards/RoleRedirect';



export default function SettingsPage() {


  return (
    <RoleRedirect allowedRoles={["student", "mentor", "supervisor", "admin"]}>
      <DashboardLayout>
        <div className="p-6">
          <Settings />
        </div>
      </DashboardLayout>
    </RoleRedirect>
  );
}
