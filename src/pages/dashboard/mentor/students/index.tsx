import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../../../layouts/DashboardLayout';
import ProtectedRoute from '../../../../guards/ProtectedRoute';
import { Student } from '../../../../types/cohort';
import Header from '../../../../sections/assigned-students/Header';
import Filters from '../../../../sections/assigned-students/Filters';
import StudentsTable from '../../../../sections/assigned-students/StudentsTable';
import StudentDetailsModal from '../../../../components/modals/mentor/StudentDetailsModal';
import { Buttons } from '../../../../components/buttons';
import { mentorAssignmentApi } from '../../../../lib/api/userAssignments';
import { fetchMentorCohortMembers } from '../../../../lib/api/cohorts';

export default function AssignedStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [specializationFilter, setSpecializationFilter] = useState<string>('all');

  useEffect(() => {
    fetchAssignedStudents();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [students, searchTerm, statusFilter, specializationFilter]);

  const fetchAssignedStudents = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('📤 Fetching assigned students from API...');
      const response = await mentorAssignmentApi.getMentorStudentAssignments();

      console.log('📥 Raw API response:', response);

      // Handle both response structures: check for success or data presence
      const hasData = response.success !== false && response.data && response.data.assignments;
      
      if (hasData) {
        console.log('✅ Assigned students data received:', response.data);

        // Flatten the nested structure: assignments -> cohorts -> students
        const studentsList: Student[] = [];
        const cohortIdToSupervisors = new Map<string, any[]>();
        
        // First, collect all unique cohort IDs and fetch supervisors for each cohort
        const cohortIds = new Set<string>();
        if (response.data.assignments && Array.isArray(response.data.assignments) && response.data.assignments.length > 0) {
          response.data.assignments.forEach((assignment: any) => {
            if (assignment.cohorts && Array.isArray(assignment.cohorts) && assignment.cohorts.length > 0) {
              assignment.cohorts.forEach((cohort: any) => {
                const cohortId = cohort.cohort_id?.toString();
                if (cohortId) {
                  cohortIds.add(cohortId);
                }
              });
            }
          });
        }
        
        // Fetch supervisors for all cohorts in parallel using mentor endpoint
        const supervisorsPromises = Array.from(cohortIds).map(async (cohortId) => {
          try {
            const members = await fetchMentorCohortMembers(cohortId);
            return { cohortId, supervisors: members.supervisors };
          } catch (err) {
            console.error(`Error fetching supervisors for cohort ${cohortId}:`, err);
            return { cohortId, supervisors: [] };
          }
        });
        
        const supervisorsResults = await Promise.all(supervisorsPromises);
        supervisorsResults.forEach(({ cohortId, supervisors }) => {
          cohortIdToSupervisors.set(cohortId, supervisors);
        });
        
        // Helper function to find supervisor email by ID
        const findSupervisorEmail = (supervisorId: number, cohortId: string): string | undefined => {
          const supervisors = cohortIdToSupervisors.get(cohortId) || [];
          const supervisor = supervisors.find((s: any) => s.id === supervisorId.toString() || s.id === supervisorId);
          return supervisor?.email;
        };
        
        if (response.data.assignments && Array.isArray(response.data.assignments) && response.data.assignments.length > 0) {
          response.data.assignments.forEach((assignment: any) => {
            if (assignment.cohorts && Array.isArray(assignment.cohorts) && assignment.cohorts.length > 0) {
              assignment.cohorts.forEach((cohort: any) => {
                if (cohort.students && Array.isArray(cohort.students) && cohort.students.length > 0) {
                  cohort.students.forEach((student: any) => {
                    // Get first proposal's category as specialization and title as current project
                    const firstProposal = student.proposals && Array.isArray(student.proposals) && student.proposals.length > 0 
                      ? student.proposals[0] 
                      : null;
                    
                    const cohortId = cohort.cohort_id?.toString();
                    const supervisorId = student.assigned_by?.id;
                    // Try to get email from response first, then from cohort members lookup
                    const supervisorEmail = student.assigned_by?.email || 
                      (supervisorId && cohortId ? findSupervisorEmail(supervisorId, cohortId) : undefined);
                    
                    studentsList.push({
                      id: student.id.toString(),
                      name: student.name,
                      email: student.email,
                      role: 'student',
                      status: 'active',
                      joinedAt: student.assigned_at || new Date().toISOString(),
                      assignedAt: student.assigned_at || new Date().toISOString(),
                      cohortId: cohortId || '',
                      cohortName: cohort.cohort_name,
                      specialization: firstProposal?.category || undefined,
                      currentProject: firstProposal?.title || undefined,
                      assignedBy: student.assigned_by ? {
                        id: student.assigned_by.id.toString(),
                        name: student.assigned_by.name,
                        email: supervisorEmail,
                      } : undefined,
                      proposals: student.proposals || [],
                      // Store raw student data for details modal
                      rawStudentData: student,
                    });
                  });
                }
              });
            }
          });
        }

        console.log('✅ Processed students list:', studentsList);
        console.log('✅ Total students found:', studentsList.length);
        setStudents(studentsList);
      } else {
        console.warn('⚠️ No assignments found or API returned no data');
        console.warn('⚠️ Response details:', {
          success: response.success,
          hasData: !!response.data,
          hasAssignments: !!(response.data && response.data.assignments),
          responseKeys: Object.keys(response),
        });
        setStudents([]);
        if (response.message) {
          setError(response.message);
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch assigned students';
      setError(errorMessage);
      console.error('❌ Error fetching assigned students:', err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...students];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(student => student.status === statusFilter);
    }

    // Specialization filter
    if (specializationFilter !== 'all') {
      filtered = filtered.filter(student => student.specialization === specializationFilter);
    }

    setFilteredStudents(filtered);
  };

  const handleStudentUpdate = async (studentId: string, updates: Partial<Student>) => {
    setStudents(prev => prev.map(student => 
      student.id === studentId ? { ...student, ...updates } : student
    ));
  };

  const handleRefresh = () => {
    fetchAssignedStudents();
  };

  const handleViewDetails = (student: Student) => {
    setSelectedStudent(student);
    setShowDetailsModal(true);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setSpecializationFilter('all');
  };

  const hasActiveFilters = Boolean(searchTerm) || statusFilter !== 'all' || specializationFilter !== 'all';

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
            <Buttons variant="outlined" color="default" onClick={handleRefresh}
              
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
        <div className="space-y-6 p-6">
          <Header 
            onRefresh={handleRefresh}
            onToggleFilters={() => setShowFilters(!showFilters)}
            showFilters={showFilters}
            hasActiveFilters={hasActiveFilters}
          />
          
          <Filters 
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            specializationFilter={specializationFilter}
            hasActiveFilters={hasActiveFilters}
            onSearchChange={setSearchTerm}
            onStatusChange={setStatusFilter}
            onSpecializationChange={setSpecializationFilter}
            onClearFilters={clearFilters}
          />

          <StudentsTable 
            students={filteredStudents}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
            onStudentUpdate={handleStudentUpdate}
            onViewDetails={handleViewDetails}
          />

          {/* Student Details Modal */}
          {showDetailsModal && selectedStudent && (
            <StudentDetailsModal 
              student={selectedStudent}
              onClose={() => {
                setShowDetailsModal(false);
                setSelectedStudent(null);
              }}
            />
          )}

        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
};
