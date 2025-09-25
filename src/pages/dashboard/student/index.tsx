// student/index.tsx
import DashboardLayout from "../../../layouts/DashboardLayout";
import ProtectedRoute from "../../../guards/ProtectedRoute";

export default function StudentDashboard() {
  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <DashboardLayout>
        <h1 className="text-2xl font-bold text-blue-700">Welcome, Student!</h1>
        <p className="text-gray-600">This is a student dashboard placeholder.</p>
      </DashboardLayout>
    </ProtectedRoute>
  );
}