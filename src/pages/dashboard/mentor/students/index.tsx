import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import AssignedStudentsListWithFilters from '../../../../components/mentor/AssignedStudentsListWithFilters';
import { Student } from '../../../../types/cohort';

import { Buttons } from '../../../../components/buttons';
export default function AssignedStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAssignedStudents();
  }, []);

  const fetchAssignedStudents = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock data - replace with actual API call
      const mockStudents: Student[] = [
        {
          id: 'student-1',
          name: 'Alice Johnson',
          email: 'alice.johnson@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-15T00:00:00Z',
          specialization: 'Computer Science',
          experience: '2nd Year',
          department: 'Computer Science',
          cohortId: 'cohort-1',
          progress: 75,
          lastActivity: '2024-01-20T10:30:00Z',
          currentProject: 'AI Chatbot Development',
          nextMilestone: 'Complete API Integration',
          mentorNotes: 'Making excellent progress on the backend implementation'
        },
        {
          id: 'student-2',
          name: 'Bob Smith',
          email: 'bob.smith@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-16T00:00:00Z',
          specialization: 'Data Science',
          experience: '3rd Year',
          department: 'Data Science',
          cohortId: 'cohort-1',
          progress: 60,
          lastActivity: '2024-01-19T14:20:00Z',
          currentProject: 'Machine Learning Pipeline',
          nextMilestone: 'Data Preprocessing Complete',
          mentorNotes: 'Needs help with feature engineering'
        },
        {
          id: 'student-3',
          name: 'Carol Davis',
          email: 'carol.davis@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-17T00:00:00Z',
          specialization: 'Software Engineering',
          experience: '2nd Year',
          department: 'Engineering',
          cohortId: 'cohort-1',
          progress: 90,
          lastActivity: '2024-01-21T09:15:00Z',
          currentProject: 'Mobile App Development',
          nextMilestone: 'App Store Submission',
          mentorNotes: 'Ready for final review and deployment'
        },
        {
          id: 'student-4',
          name: 'David Wilson',
          email: 'david.wilson@student.edu',
          role: 'student',
          status: 'active',
          joinedAt: '2024-01-18T00:00:00Z',
          specialization: 'Machine Learning',
          experience: '4th Year',
          department: 'Computer Science',
          cohortId: 'cohort-1',
          progress: 45,
          lastActivity: '2024-01-18T16:45:00Z',
          currentProject: 'Deep Learning Research',
          nextMilestone: 'Model Training Complete',
          mentorNotes: 'Struggling with hyperparameter tuning'
        },
        {
          id: 'student-5',
          name: 'Emma Brown',
          email: 'emma.brown@student.edu',
          role: 'student',
          status: 'pending',
          joinedAt: '2024-01-19T00:00:00Z',
          specialization: 'Cybersecurity',
          experience: '1st Year',
          department: 'Computer Science',
          cohortId: 'cohort-1',
          progress: 25,
          lastActivity: '2024-01-19T11:30:00Z',
          currentProject: 'Security Assessment Tool',
          nextMilestone: 'Complete Initial Setup',
          mentorNotes: 'New student, needs orientation'
        },
        {
          id: 'student-6',
          name: 'Frank Miller',
          email: 'frank.miller@student.edu',
          role: 'student',
          status: 'inactive',
          joinedAt: '2024-01-10T00:00:00Z',
          specialization: 'Web Development',
          experience: '3rd Year',
          department: 'Engineering',
          cohortId: 'cohort-1',
          progress: 85,
          lastActivity: '2024-01-15T08:00:00Z',
          currentProject: 'E-commerce Platform',
          nextMilestone: 'Performance Optimization',
          mentorNotes: 'On leave for personal reasons'
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setStudents(mockStudents);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch assigned students');
      console.error('Error fetching assigned students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStudentUpdate = async (studentId: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(student => 
      student.id === studentId ? { ...student, ...updates } : student
    ));
  };

  const handleRefresh = () => {
    fetchAssignedStudents();
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['mentor']}>
        <DashboardLayout>
          <div className="space-y-6">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-96 mb-6"></div>
              <div className="h-96 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={['mentor']}>
        <DashboardLayout>
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Students</h3>
            <p className="text-sm text-gray-500 mb-4">{error}</p>
            <Buttons variant="contained" color="add"onClick={handleRefresh}
              
            >
              Try Again
            </Buttons>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['mentor']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Assigned Students</h1>
                  <p className="text-gray-600">Manage and support your assigned students</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <Buttons onClick={handleRefresh}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh
                </Buttons>
              </div>
            </div>
          </div>

          {/* Students List with Filters */}
          <AssignedStudentsListWithFilters 
            students={students}
            onStudentUpdate={handleStudentUpdate}
            loading={loading}
          />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
