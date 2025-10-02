import React from "react";
import DashboardLayout from "../../src/layouts/DashboardLayout";
import RouteGuard from "../../src/guards/RouteGuard";

export default function ReportsPage() {
  return (
    <RouteGuard allowedRoles={["mentor"]}>
      <DashboardLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-blue-700">Reports</h1>
          <p className="text-gray-600">View and manage cohort reports and analytics.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Cohort Performance</h3>
            <p className="text-gray-600 text-sm mb-4">Track progress and engagement metrics.</p>
            <button className="text-blue-600 hover:text-blue-700 font-medium">
              View Report →
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Student Progress</h3>
            <p className="text-gray-600 text-sm mb-4">Individual student development tracking.</p>
            <button className="text-blue-600 hover:text-blue-700 font-medium">
              View Report →
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Project Analytics</h3>
            <p className="text-gray-600 text-sm mb-4">Project completion and quality metrics.</p>
            <button className="text-blue-600 hover:text-blue-700 font-medium">
              View Report →
            </button>
          </div>
        </div>
      </DashboardLayout>
    </RouteGuard>
  );
}
