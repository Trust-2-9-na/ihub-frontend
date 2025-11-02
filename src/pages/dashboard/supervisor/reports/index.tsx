import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { useAuth } from '../../../../context/AuthContext';
import { SupervisorCohortProgress, SupervisorStudentProgress } from '../../../../components/cohort';
import ReportFilters from '../../../../sections/Filter/proposal/ReportFilters';
import ReportExport from '../../../../components/analytics/ReportExport';
import Toast from '../../../../components/common/Toast';

interface ReportFilters {
  dateRange: '7d' | '30d' | '90d' | '1y' | 'all';
  cohortFilter: string;
  mentorFilter: string;
  reportType: 'overview' | 'cohorts' | 'students' | 'projects' | 'mentors';
}

export default function SupervisorReportsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState<ReportFilters>({
    dateRange: '30d',
    cohortFilter: 'all',
    mentorFilter: 'all',
    reportType: 'overview'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const handleFiltersChange = (newFilters: ReportFilters) => {
    setFilters(newFilters);
  };

  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    setToast({ 
      message: `Report exported as ${format.toUpperCase()} successfully!`, 
      type: 'success' 
    });
  };

  const renderReportContent = () => {
    switch (filters.reportType) {
      case 'cohorts':
        return <SupervisorCohortProgress filters={filters} />;
      case 'students':
        return <SupervisorStudentProgress filters={filters} />;
      case 'overview':
      default:
        return (
          <div className="space-y-6">
            <SupervisorCohortProgress filters={filters} />
            <SupervisorStudentProgress filters={filters} />
          </div>
        );
    }
  };

  return (
    <ProtectedRoute allowedRoles={["supervisor"]}>
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
          <div className="space-y-6 p-6">
            {/* Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="mb-4 sm:mb-0">
                  <h1 className="text-2xl font-bold text-gray-900">Supervisor Reports</h1>
                  <p className="text-gray-600 mt-1">
                    Track progress and performance of your cohorts and students
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <ReportExport 
                    filters={filters}
                    onExport={handleExport}
                  />
                </div>
              </div>
            </div>

            {/* Filters */}
            <ReportFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              userRole={user?.role}
            />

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

            {/* Report Content */}
            <div className="space-y-6">
              {renderReportContent()}
            </div>

            {/* Toast Notification */}
            {toast && (
              <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast(null)}
              />
            )}
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
