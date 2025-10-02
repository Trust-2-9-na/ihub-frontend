// admin/index.tsx
import React from "react";
import DashboardLayout from "../../../src/layouts/DashboardLayout";
import ProtectedRoute from "../../../src/guards/ProtectedRoute";
import { useCohortManagement } from "../../../src/hooks/useCohortManagement";
import { useAuth } from "../../../src/context/AuthContext";
import Link from "next/link";
import CohortList from "../../../src/components/cohort/CohortList";

export default function AdminDashboard() {
    const { user } = useAuth();
    const { cohorts, loading, error, stats } = useCohortManagement();


    const handleViewCohortDetails = (cohort: any) => {
        console.log('Viewing cohort details:', cohort);
    };

    return (
        <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardLayout>
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                            <p className="mt-1 text-sm text-gray-500">
                                Welcome back, {user?.username || 'Admin'}! Manage your system from here.
                            </p>
                        </div>
                        <div className="mt-4 sm:mt-0">
                            <Link
                                href="/admin/cohorts"
                                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                <svg className="-ml-1 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Manage Cohorts
                            </Link>
                        </div>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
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

                    {/* Cohort Overview */}
                    <div className="bg-white shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg leading-6 font-medium text-gray-900">
                                    Recent Cohorts
                                </h3>
                                <Link
                                    href="/admin/cohorts"
                                    className="text-sm font-medium text-blue-600 hover:text-blue-500"
                                >
                                    View all cohorts →
                                </Link>
                            </div>

                            <CohortList 
                                cohorts={cohorts} 
                                loading={loading} 
                                onViewDetails={handleViewCohortDetails}
                            />
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}