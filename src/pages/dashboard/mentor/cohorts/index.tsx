import React from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../../components/guards/ProfileCompletionGuard';
import { useMentorCohorts } from '../../../../hooks/useMentorCohorts';
import { CohortAPI } from '../../../../lib/api/cohorts';
import { CohortTable } from '../../../../components/cohort';
import { 
  Users, 
  GraduationCap,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { Buttons } from '../../../../components/buttons';

export default function MentorCohortsPage() {
  const router = useRouter();
  const { cohorts, loading, error, refreshCohorts } = useMentorCohorts();

  // Ensure cohorts is always an array
  const safeCohorts = Array.isArray(cohorts) ? cohorts : [];

  // Convert CohortAPI to table format
  const tableCohorts = safeCohorts.map((cohort) => {
    const now = new Date();
    const startDate = new Date(cohort.start_date);
    const endDate = new Date(cohort.end_date);
    
    let status: string;
    if (cohort.is_archived) {
      status = 'inactive';
    } else if (now < startDate) {
      status = 'upcoming';
    } else if (now > endDate) {
      status = 'completed';
    } else {
      status = 'active';
    }

    return {
      id: cohort.cohort_id.toString(),
      name: cohort.name,
      description: cohort.description,
      status: status,
      currentMembers: cohort.students?.length || 0,
      maxMembers: undefined,
      startDate: cohort.start_date,
      endDate: cohort.end_date,
      department: undefined
    };
  });

  const handleViewCohortDetails = (cohort: { id: string; name?: string }) => {
    router.push(`/dashboard/mentor/cohorts/${cohort.id}`);
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["mentor"]}>
        <ProfileCompletionGuard>
          <DashboardLayout>
            <div className="space-y-6">
              {/* Header */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                      <Users className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">My Cohorts</h1>
                      <p className="text-gray-600 mt-1">View your assigned cohorts and their details</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Loading State */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-center py-12">
                  <div className="flex items-center space-x-3">
                    <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
                    <span className="text-gray-600">Loading your cohorts...</span>
                  </div>
                </div>
              </div>
            </div>
          </DashboardLayout>
        </ProfileCompletionGuard>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["mentor"]}>
      <ProfileCompletionGuard>
        <DashboardLayout>
          <div className="space-y-6 p-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Cohorts</h1>
                    <p className="text-gray-600 mt-1">View your assigned cohorts and their details</p>
                  </div>
                </div>
                <Buttons
                  variant="outlined"
                  size="small"
                  onClick={refreshCohorts}
                  className="flex items-center space-x-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh</span>
                </Buttons>
              </div>
            </div>

            {/* Error State */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <div className="flex items-start">
                  <AlertCircle className="w-6 h-6 text-red-500 mt-0.5 mr-3" />
                  <div>
                    <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Cohorts</h3>
                    <p className="text-red-700 mb-4">{error}</p>
                    <Buttons
                      variant="outlined"
                      size="small"
                      onClick={refreshCohorts}
                      className="text-red-700 border-red-300 hover:bg-red-50"
                    >
                      Try Again
                    </Buttons>
                  </div>
                </div>
              </div>
            )}

            {/* Cohorts Table */}
            {!error && (
              <>
                {tableCohorts.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                    <GraduationCap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Cohorts Assigned</h3>
                    <p className="text-gray-600 mb-6">
                      You haven't been assigned to any cohorts yet. Contact your supervisor for more information.
                    </p>
                  </div>
                ) : (
                  <CohortTable
                    cohorts={tableCohorts}
                    loading={loading}
                    onViewDetails={handleViewCohortDetails}
                    showSelection={false}
                    showEdit={false}
                    showDelete={false}
                    showManageWindows={false}
                  />
                )}
              </>
            )}
          </div>
        </DashboardLayout>
      </ProfileCompletionGuard>
    </ProtectedRoute>
  );
}

