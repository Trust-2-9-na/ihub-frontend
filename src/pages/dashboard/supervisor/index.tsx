// supervisor/index.tsx
import DashboardLayout from "../../../layouts/DashboardLayout";
import ProtectedRoute from "../../../guards/ProtectedRoute";

export default function SupervisorDashboard() {
  return (
    <ProtectedRoute allowedRoles={["supervisor"]}>
      <DashboardLayout>
        <h1 className="text-2xl font-bold text-blue-700">Welcome, Supervisor!</h1>
        <p className="text-gray-600">This is your dashboard placeholder.</p>
      </DashboardLayout>
    </ProtectedRoute>
  );
}