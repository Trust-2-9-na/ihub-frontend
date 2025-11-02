import React, { useState, useEffect } from 'react';
import { apiClient } from '../../../lib/api/apiClient';
import { Buttons } from '../../buttons/index';
import { Users, UserCheck, Calendar, X, ChevronDown, ChevronRight, RefreshCw } from 'lucide-react';

interface MentorStudentAssignmentsModalProps {
  cohortId?: string;
  onClose: () => void;
}

interface MentorData {
  id: number;
  name: string;
  email: string;
}

interface CohortData {
  cohort_id: number;
  cohort_name: string;
  students: StudentData[];
}

interface StudentData {
  id: number;
  name: string;
  email: string;
  assigned_at: string;
  assigned_by?: {
    id: number;
    name: string;
  };
}

interface Assignment {
  mentor: MentorData;
  cohorts: CohortData[];
}

export default function MentorStudentAssignmentsModal({
  cohortId,
  onClose
}: MentorStudentAssignmentsModalProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedMentors, setExpandedMentors] = useState<Set<number>>(new Set());
  const [expandedCohorts, setExpandedCohorts] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchAssignments();
  }, [cohortId]);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (cohortId) params.append('cohort_id', cohortId);
      
      const endpoint = `/api/supervisor/mentor/students${params.toString() ? `?${params.toString()}` : ''}`;
      
      console.log('📤 Fetching mentor-student assignments:', { endpoint, cohortId });
      
      const response = await apiClient.get(endpoint, { requireAuth: true });
      
      console.log('📥 Assignments response:', {
        success: response.success,
        status: response.status,
        message: response.message,
        data: response.data,
        dataType: typeof response.data,
        isArray: Array.isArray(response.data)
      });
      
      if (response.success && response.data) {
        const data = response.data;
        let assignmentsList: any[] = [];
        
        // Handle different response structures
        if (Array.isArray(data)) {
          // Direct array response
          assignmentsList = data;
        } else if (data.assignments && Array.isArray(data.assignments)) {
          // Nested assignments property
          assignmentsList = data.assignments;
        } else if (data.data && Array.isArray(data.data)) {
          // Double nested data
          assignmentsList = data.data;
        } else if (data.data?.assignments && Array.isArray(data.data.assignments)) {
          // Triple nested
          assignmentsList = data.data.assignments;
        }
        
        console.log('📊 Parsed assignments:', {
          count: assignmentsList.length,
          assignments: assignmentsList
        });
        
        setAssignments(assignmentsList);
        
        // Auto-expand first mentor and first cohort
        if (assignmentsList.length > 0 && assignmentsList[0].mentor) {
          setExpandedMentors(new Set([assignmentsList[0].mentor.id]));
          if (assignmentsList[0].cohorts && assignmentsList[0].cohorts.length > 0) {
            const firstCohortKey = `${assignmentsList[0].mentor.id}-${assignmentsList[0].cohorts[0].cohort_id}`;
            setExpandedCohorts(new Set([firstCohortKey]));
          }
        }
      } else {
        console.error('❌ Failed to fetch assignments:', {
          success: response.success,
          message: response.message,
          data: response.data
        });
        setError(response.message || 'Failed to fetch assignments');
        setAssignments([]);
      }
    } catch (err: any) {
      console.error('❌ Error fetching assignments:', err);
      setError(err?.message || 'An error occurred while fetching assignments');
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleMentor = (mentorId: number) => {
    setExpandedMentors(prev => {
      const next = new Set(prev);
      if (next.has(mentorId)) {
        next.delete(mentorId);
      } else {
        next.add(mentorId);
      }
      return next;
    });
  };

  const toggleCohort = (mentorId: number, cohortId: number) => {
    const key = `${mentorId}-${cohortId}`;
    setExpandedCohorts(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 flex items-center">
                <UserCheck className="mr-2 h-6 w-6 text-blue-600" />
                Mentor-Student Assignments
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                View all mentor-student assignments{cohortId ? ' for this cohort' : ''}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <Buttons
                variant="outlined"
                onClick={fetchAssignments}
                disabled={loading}
                className="text-gray-600 hover:text-gray-900"
              >
                <RefreshCw size={18} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Buttons>
              <Buttons onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </Buttons>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-100 border-t-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading assignments...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <X className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Assignments</h3>
              <p className="text-sm text-gray-600 mb-4">{error}</p>
              <Buttons onClick={fetchAssignments}>
                Try Again
              </Buttons>
            </div>
          ) : assignments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Users className="h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Assignments Found</h3>
              <p className="text-sm text-gray-600">No mentor-student assignments found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {assignments.map((assignment, index) => {
                const mentor = assignment.mentor;
                const isMentorExpanded = expandedMentors.has(mentor.id);
                
                return (
                  <div key={mentor.id || index} className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Mentor Header */}
                    <div
                      className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-4 cursor-pointer hover:from-blue-100 hover:to-blue-200 transition-colors"
                      onClick={() => toggleMentor(mentor.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                            <UserCheck className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 text-lg">{mentor.name}</h3>
                            <p className="text-sm text-gray-600">{mentor.email}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">
                              {assignment.cohorts?.reduce((sum, cohort) => sum + (cohort.students?.length || 0), 0) || 0} student(s)
                            </p>
                            <p className="text-xs text-gray-500">
                              {assignment.cohorts?.length || 0} cohort(s)
                            </p>
                          </div>
                        </div>
                        <div className="ml-4">
                          {isMentorExpanded ? (
                            <ChevronDown className="h-5 w-5 text-gray-600" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-600" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Cohorts List */}
                    {isMentorExpanded && assignment.cohorts && assignment.cohorts.length > 0 && (
                      <div className="bg-white divide-y divide-gray-200">
                        {assignment.cohorts.map((cohort, cohortIndex) => {
                          const cohortKey = `${mentor.id}-${cohort.cohort_id}`;
                          const isCohortExpanded = expandedCohorts.has(cohortKey);
                          
                          return (
                            <div key={cohort.cohort_id || cohortIndex} className="border-b border-gray-100 last:border-b-0">
                              {/* Cohort Header */}
                              <div
                                className="px-6 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                                onClick={() => toggleCohort(mentor.id, cohort.cohort_id)}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-3">
                                    {isCohortExpanded ? (
                                      <ChevronDown className="h-4 w-4 text-gray-500" />
                                    ) : (
                                      <ChevronRight className="h-4 w-4 text-gray-500" />
                                    )}
                                    <div>
                                      <h4 className="font-medium text-gray-900">{cohort.cohort_name || `Cohort ${cohort.cohort_id}`}</h4>
                                      <p className="text-xs text-gray-500">ID: {cohort.cohort_id}</p>
                                    </div>
                                  </div>
                                  <span className="text-sm text-gray-600">
                                    {cohort.students?.length || 0} student(s)
                                  </span>
                                </div>
                              </div>

                              {/* Students List */}
                              {isCohortExpanded && cohort.students && cohort.students.length > 0 && (
                                <div className="bg-white">
                                  <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                      <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                          Student
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                          Email
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                          Assigned At
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                          Assigned By
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                      {cohort.students.map((student, studentIndex) => (
                                        <tr key={student.id || studentIndex} className="hover:bg-gray-50">
                                          <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center space-x-3">
                                              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                                <Users className="h-4 w-4 text-green-600" />
                                              </div>
                                              <span className="text-sm font-medium text-gray-900">{student.name}</span>
                                            </div>
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {student.email}
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            <div className="flex items-center space-x-1">
                                              <Calendar className="h-4 w-4 text-gray-400" />
                                              <span>{formatDate(student.assigned_at)}</span>
                                            </div>
                                          </td>
                                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                            {student.assigned_by?.name || '-'}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                              
                              {isCohortExpanded && (!cohort.students || cohort.students.length === 0) && (
                                <div className="px-6 py-4 text-center text-sm text-gray-500">
                                  No students assigned in this cohort
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    
                    {isMentorExpanded && (!assignment.cohorts || assignment.cohorts.length === 0) && (
                      <div className="px-6 py-4 text-center text-sm text-gray-500 bg-white">
                        No cohort assignments found for this mentor
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {!loading && !error && (
              <span>
                Showing {assignments.length} mentor(s) with assignments
              </span>
            )}
          </div>
          <Buttons onClick={onClose} className="px-4 py-2">
            Close
          </Buttons>
        </div>
      </div>
    </div>
  );
}

