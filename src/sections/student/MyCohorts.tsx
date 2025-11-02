import React from 'react';
import CohortList from '../../components/cohort/CohortList';
import { useStudentCohorts } from '../../hooks/useStudentCohorts';
import { Cohort } from '../../types/cohort';
import { CohortAPI } from '../../lib/api/cohorts';

export default function MyCohorts() {
  const { cohorts: apiCohorts, loading: cohortsLoading, error: cohortsError } = useStudentCohorts();

  // Add safety check and debug logging
  console.log('🔍 MyCohorts - apiCohorts:', apiCohorts, 'type:', typeof apiCohorts, 'isArray:', Array.isArray(apiCohorts));

  // Ensure apiCohorts is an array before mapping
  const safeApiCohorts = Array.isArray(apiCohorts) ? apiCohorts : [];

  // Transform CohortAPI to Cohort format
  const cohorts: Cohort[] = safeApiCohorts.map((apiCohort: CohortAPI): Cohort => ({
    id: apiCohort.cohort_id.toString(),
    name: apiCohort.name,
    description: apiCohort.description,
    startDate: apiCohort.start_date,
    endDate: apiCohort.end_date,
    status: apiCohort.is_archived ? 'inactive' : 'active',
    createdBy: apiCohort.creator?.full_name || 'Unknown',
    createdAt: apiCohort.created_at,
    updatedAt: apiCohort.created_at, // API doesn't provide updated_at
    currentMembers: apiCohort.students?.length || 0,
    maxMembers: undefined,
    supervisors: apiCohort.supervisors?.map(s => ({
      id: s.user_id.toString(),
      name: s.full_name,
      email: '',
      role: 'supervisor' as const,
      avatar: null,
      status: 'active' as const,
      joinedAt: apiCohort.created_at,
    })) || [],
  }));

  const handleViewCohortDetails = (cohort: Cohort) => {
    // Navigate to cohort details page
    window.location.href = `/dashboard/student/cohort/${cohort.id}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-8 h-8 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-lg flex items-center justify-center mr-3 shadow-sm">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-800">My Cohorts</h2>
      </div>
      
      {cohortsError && (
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
                <p>{cohortsError}</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <CohortList 
        cohorts={cohorts} 
        loading={cohortsLoading} 
        onViewDetails={handleViewCohortDetails}
      />
    </div>
  );
}
