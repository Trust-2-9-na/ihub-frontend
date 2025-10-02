// src/pages/dashboard/mentor/index.tsx
import React from "react";
import DashboardLayout from "../../../src/layouts/DashboardLayout";
import ProtectedRoute from "../../../src/guards/ProtectedRoute";
import CohortList from "../../../src/components/cohort/CohortList";
import { useCohortManagement } from "../../../src/hooks/useCohortManagement";

export default function MentorDashboard() {
  const { cohorts, loading, error } = useCohortManagement();

  const handleViewDetails = (cohort: any) => {
    // Navigate to cohort details page or show modal
    console.log('Viewing cohort details:', cohort);
  };

  return (
    <ProtectedRoute allowedRoles={["mentor"]}>
      <DashboardLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-blue-700">Welcome, Mentor!</h1>
          <p className="text-gray-600">Here are your assigned cohorts:</p>
        </div>
        
        {/* Error Display */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <CohortList 
          cohorts={cohorts} 
          loading={loading} 
          onViewDetails={handleViewDetails}
        />
      </DashboardLayout>
    </ProtectedRoute>
  );
}