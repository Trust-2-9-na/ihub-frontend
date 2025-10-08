import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';

export default function SupervisorCohortsPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the read-only view
    router.replace('/dashboard/supervisor/cohorts/view');
  }, [router]);

  return (
    <ProtectedRoute allowedRoles={['supervisor']}>
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-600">Redirecting to cohorts view...</p>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
