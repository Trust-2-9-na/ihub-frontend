import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../guards/ProtectedRoute';
import CohortViewHeader from '../../../sections/header/cohort/CohortViewHeader';
import CohortSupervisorManagement from '../../../components/cohort/CohortSupervisorManagement';
import CohortMembersList from '../../../components/cohort/CohortMembersList';
import CohortActivities from '../../../components/cohort/CohortActivities';
import { adminCohortApi } from '../../../lib/api/cohorts';
import { Cohort, User, CohortActivity } from '../../../types/cohort';

import { Buttons } from '../../../components/buttons/index';
export default function AdminCohortViewPage() {
  const router = useRouter();
  const { id } = router.query;
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchCohortDetails();
    }
  }, [id]);

  const fetchCohortDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockCohort: Cohort = {
        id: id as string,
        name: 'Computer Science 2024',
        description: 'Advanced computer science concepts and practical applications for 2024 cohort. This program covers modern software development, data structures, algorithms, and real-world project experience.',
        startDate: '2024-01-15',
        endDate: '2024-12-15',
        status: 'active',
        studentCount: 25,
        createdBy: 'admin-1',
        supervisorId: 'supervisor-1',
        supervisorIds: ['supervisor-1', 'supervisor-2'],
        supervisors: [
          {
            id: 'supervisor-1',
            name: 'Dr. Sarah Johnson',
            email: 'sarah.johnson@university.edu',
            role: 'supervisor',
            status: 'active',
            joinedAt: '2023-01-15T00:00:00Z',
            specialization: 'Computer Science',
            experience: '10+ years',
            department: 'Computer Science'
          },
          {
            id: 'supervisor-2',
            name: 'Prof. Michael Chen',
            email: 'michael.chen@university.edu',
            role: 'supervisor',
            status: 'active',
            joinedAt: '2022-08-20T00:00:00Z',
            specialization: 'Data Science',
            experience: '8+ years',
            department: 'Data Science'
          }
        ],
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setCohort(mockCohort);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cohort details');
      console.error('Error fetching cohort details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSupervisorAssignment = async (supervisorIds: string[]) => {
    if (!cohort) return false;
    
    try {
      console.log(`Assigning supervisors ${supervisorIds.join(', ')} to cohort ${cohort.id}`);
      
      const response = await adminCohortApi.assignSupervisors(cohort.id, supervisorIds);
      
      if (response.success) {
        // Update local state
        setCohort(prev => prev ? { ...prev, supervisorIds } : null);
        return true;
      } else {
        console.error('Failed to assign supervisors:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Error assigning supervisors:', error);
      return false;
    }
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <DashboardLayout>
          <div className="space-y-6">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-96 mb-6"></div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="h-64 bg-gray-200 rounded-xl"></div>
                  <div className="h-64 bg-gray-200 rounded-xl"></div>
                </div>
                <div className="space-y-6">
                  <div className="h-48 bg-gray-200 rounded-xl"></div>
                  <div className="h-48 bg-gray-200 rounded-xl"></div>
                </div>
              </div>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (error || !cohort) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <DashboardLayout>
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Cohort</h3>
            <p className="text-sm text-gray-500 mb-4">
              {error || 'Cohort not found'}
            </p>
            <Buttons onClick={() => router.back()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go Back
            </Buttons>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <CohortViewHeader cohort={cohort} />

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Supervisor Management and Members */}
            <div className="lg:col-span-2 space-y-6">
              {/* Supervisor Management */}
              <CohortSupervisorManagement 
                cohort={cohort}
                onSupervisorAssignment={handleSupervisorAssignment}
              />

              {/* Members List */}
              <CohortMembersList cohortId={cohort.id} />
            </div>

            {/* Right Column - Activities */}
            <div className="space-y-6">
              <CohortActivities cohortId={cohort.id} />
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
