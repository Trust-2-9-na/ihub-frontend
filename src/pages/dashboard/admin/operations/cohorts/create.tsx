// Admin Create Cohort Page
import React, { useState } from "react";
import { useRouter } from "next/router";
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import { useCohortManagement } from '../../../../../hooks/useCohortManagement';
import { useAuth } from '../../../../../context/AuthContext';
import { CreateCohortRequest } from "../../../../../types/cohort";
import { CohortForm } from '../../../../../components/cohort';
import { Buttons } from '../../../../../components/buttons/index';
import BackendConnectivityTest from '../../../../../components/debug/BackendConnectivityTest';
import AuthenticationDebugger from '../../../../../components/debug/AuthenticationDebugger';
import { ArrowLeft, Users, Calendar, FileText } from "lucide-react";

export default function AdminCreateCohortPage() {
    const router = useRouter();
    const { user } = useAuth();
    const { createCohort } = useCohortManagement();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleCreateCohort = async (data: CreateCohortRequest): Promise<boolean> => {
        setLoading(true);
        setError(null);
        
        try {
            const success = await createCohort(data);
            if (success) {
                // Redirect to operations cohorts list page
                router.push('/dashboard/admin/operations/cohorts');
                return true;
            } else {
                setError('Failed to create cohort. Please try again.');
                return false;
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An error occurred while creating the cohort';
            setError(errorMessage);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        router.push('/dashboard/admin/operations/cohorts');
    };

    return (
        <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardLayout>
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center space-x-4">
                            <Buttons
                                onClick={handleCancel}
                                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                <ArrowLeft size={16} className="mr-2" />
                                Back
                            </Buttons>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Create New Cohort</h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    Set up a new cohort with basic information and settings
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="space-y-4">
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex">
                                    <div className="ml-3">
                                        <h3 className="text-sm font-medium text-red-800">Error</h3>
                                        <div className="mt-2 text-sm text-red-700">
                                            <p>{error}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Backend Connectivity Test */}
                            <BackendConnectivityTest />
                            
                            {/* Authentication Debugger */}
                            <AuthenticationDebugger />
                        </div>
                    )}

                    {/* Create Form */}
                    <div className="bg-white shadow rounded-lg">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                                    <Users className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">Cohort Information</h3>
                                    <p className="text-sm text-gray-500">Fill in the details for the new cohort</p>
                                </div>
                            </div>
                        </div>
                        <div className="px-6 py-6">
                            <CohortForm
                                onSubmit={handleCreateCohort}
                                onCancel={handleCancel}
                                title="Create New Cohort"
                            />
                        </div>
                    </div>

                    {/* Help Section */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0">
                                <FileText className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-blue-800">Creating a Cohort</h3>
                                <div className="mt-2 text-sm text-blue-700">
                                    <ul className="list-disc list-inside space-y-1">
                                        <li>Provide a clear, descriptive name for the cohort</li>
                                        <li>Include detailed description of the cohort's purpose and goals</li>
                                        <li>Set appropriate start and end dates for the cohort period</li>
                                        <li>You can add supervisors and members after creating the cohort</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}
