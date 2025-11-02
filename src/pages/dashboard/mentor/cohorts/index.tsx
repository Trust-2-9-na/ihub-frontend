import React from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import ProfileCompletionGuard from '../../../../components/guards/ProfileCompletionGuard';
import { useMentorCohorts } from '../../../../hooks/useMentorCohorts';
import { CohortAPI } from '../../../../lib/api/cohorts';
import { 
  Users, 
  Calendar, 
  Clock, 
  User, 
  GraduationCap,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { Buttons } from '../../../../components/buttons';

export default function MentorCohortsPage() {
  const router = useRouter();
  const { cohorts, loading, error, refreshCohorts } = useMentorCohorts();

  // Ensure cohorts is always an array
  const safeCohorts = Array.isArray(cohorts) ? cohorts : [];

  const handleViewCohortDetails = (cohort: CohortAPI) => {
    router.push(`/dashboard/mentor/cohorts/${cohort.cohort_id}`);
  };

  const getStatusIcon = (cohort: CohortAPI) => {
    const now = new Date();
    const startDate = new Date(cohort.start_date);
    const endDate = new Date(cohort.end_date);

    if (now < startDate) {
      return <Clock className="w-4 h-4 text-blue-500" />;
    } else if (now > endDate) {
      return <XCircle className="w-4 h-4 text-gray-500" />;
    } else {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getStatusText = (cohort: CohortAPI) => {
    const now = new Date();
    const startDate = new Date(cohort.start_date);
    const endDate = new Date(cohort.end_date);

    if (now < startDate) {
      return 'Upcoming';
    } else if (now > endDate) {
      return 'Completed';
    } else {
      return 'Active';
    }
  };

  const getStatusColor = (cohort: CohortAPI) => {
    const now = new Date();
    const startDate = new Date(cohort.start_date);
    const endDate = new Date(cohort.end_date);

    if (now < startDate) {
      return 'bg-blue-100 text-blue-800 border-blue-200';
    } else if (now > endDate) {
      return 'bg-gray-100 text-gray-800 border-gray-200';
    } else {
      return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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

            {/* Cohorts List */}
            {!error && (
              <div className="space-y-4">
                {safeCohorts.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                    <GraduationCap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Cohorts Assigned</h3>
                    <p className="text-gray-600 mb-6">
                      You haven't been assigned to any cohorts yet. Contact your supervisor for more information.
                    </p>
                  </div>
                ) : (
                  safeCohorts.map((cohort) => (
                    <div 
                      key={cohort.cohort_id} 
                      className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
                      onClick={() => handleViewCohortDetails(cohort)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <h3 className="text-xl font-semibold text-gray-900">{cohort.name}</h3>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(cohort)}`}>
                              <div className="flex items-center space-x-1">
                                {getStatusIcon(cohort)}
                                <span>{getStatusText(cohort)}</span>
                              </div>
                            </span>
                          </div>
                          
                          <p className="text-gray-600 mb-4">{cohort.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>
                                <span className="font-medium">Start:</span> {formatDate(cohort.start_date)}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>
                                <span className="font-medium">End:</span> {formatDate(cohort.end_date)}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <User className="w-4 h-4" />
                              <span>
                                <span className="font-medium">Created by:</span> {cohort.creator?.full_name || (typeof cohort.created_by === 'string' ? cohort.created_by : cohort.created_by?.full_name) || 'Unknown'}
                              </span>
                            </div>
                          </div>

                          {/* Supervisors */}
                          {cohort.supervisors && cohort.supervisors.length > 0 && (
                            <div className="mb-4">
                              <h4 className="text-sm font-medium text-gray-700 mb-2">Supervisors:</h4>
                              <div className="flex flex-wrap gap-2">
                                {cohort.supervisors.map((supervisor, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md"
                                  >
                                    {supervisor.full_name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Students */}
                          {cohort.students && cohort.students.length > 0 && (
                            <div className="mb-4">
                              <h4 className="text-sm font-medium text-gray-700 mb-2">
                                Students ({cohort.students.length}):
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {cohort.students.slice(0, 5).map((student, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-md"
                                  >
                                    {student.full_name}
                                  </span>
                                ))}
                                {cohort.students.length > 5 && (
                                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
                                    +{cohort.students.length - 5} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Click indicator */}
                        <div className="flex items-center text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-sm font-medium mr-2">View Details</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </DashboardLayout>
      </ProfileCompletionGuard>
    </ProtectedRoute>
  );
}

