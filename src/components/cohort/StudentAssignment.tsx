import React, { useState, useEffect } from 'react';
import { UserPlus, Users, Search, X, RefreshCw, AlertCircle, User, Plus } from 'lucide-react';
import { Buttons } from '../buttons';
import { getAllStudents } from '../../lib/api/users';
import { User as ApiUser } from '../../types/user';

interface StudentAssignmentProps {
  cohortId: string;
  currentStudents: any[];
  onAssignStudents: (studentIds: string[]) => Promise<void>;
  onRemoveStudent: (studentId: string) => Promise<void>;
  loading: boolean;
}

// Transform API User to Student format for compatibility
const transformUserToStudent = (user: ApiUser) => {
  const profile = user.profile || { first_name: '', last_name: '' };
  const studentProfile = user.student_profile;
  
  console.log('🔄 Transforming student:', {
    user_uuid: user.user_uuid,
    username: user.username,
    email: user.email,
    hasProfile: !!user.profile,
    hasStudentProfile: !!user.student_profile,
    profileData: user.profile,
    studentProfileData: user.student_profile
  });
  
  return {
    id: user.user_uuid,
    name: `${profile.first_name} ${profile.last_name}`.trim() || user.username || 'Unknown Student',
    email: user.email || '',
    studentId: user.username || '', // Using username as student ID
    program: studentProfile?.program || '',
    yearOfStudy: studentProfile?.year_of_study || '',
    status: user.is_active ? 'active' : 'inactive',
    school: studentProfile?.school || '',
    joinedAt: new Date().toISOString() // API doesn't provide this
  };
};

export default function StudentAssignment({
  cohortId,
  currentStudents,
  onAssignStudents,
  onRemoveStudent,
  loading
}: StudentAssignmentProps) {
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [assigning, setAssigning] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [availableStudents, setAvailableStudents] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Use real data from props
  const currentStudentsData = currentStudents || [];

  useEffect(() => {
    const fetchAvailableStudents = async () => {
      setLoadingStudents(true);
      try {
        console.log('🔍 Fetching students from users API...');
        const response = await getAllStudents();
        
        console.log('📊 Students API Response:', response);
        
        // Check if response has students data
        if (response.data && response.data.students && Array.isArray(response.data.students)) {
          console.log('✅ Students fetched successfully:', response.data.students.length);
          console.log('👥 Raw students data:', response.data.students);
          
          // Log all user roles to see what's available
          const allRoles = response.data.students.map(user => ({ 
            id: user.user_uuid, 
            role: user.role,
            username: user.username,
            email: user.email,
            hasStudentProfile: !!user.student_profile
          }));
          console.log('🎭 Available user roles:', allRoles);
          
          // Since the API endpoint is /api/admin/students, all returned users should be students
          // We'll trust the API endpoint and not filter by role since role might be undefined
          const transformedStudents = response.data.students
            .map(transformUserToStudent);
          
          console.log('🔄 Transformed students:', transformedStudents);
          setAvailableStudents(transformedStudents);
        } else {
          console.warn('⚠️ API response missing students data:', response);
          setAvailableStudents([]);
        }
      } catch (error) {
        console.error('❌ Error fetching students:', error);
        setAvailableStudents([]);
      } finally {
        setLoadingStudents(false);
      }
    };

    fetchAvailableStudents();
  }, []);

  const filteredStudents = availableStudents.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.program.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAssignStudents = async () => {
    if (selectedStudentIds.length === 0) {
      setError('Please select at least one student to assign');
      return;
    }

    try {
      setAssigning(true);
      setError(null);
      await onAssignStudents(selectedStudentIds);
      setSelectedStudentIds([]);
      setShowAssignModal(false);
      // Remove assigned students from available list
      setAvailableStudents(prev => prev.filter((s: any) => !selectedStudentIds.includes(s.id)));
    } catch (err) {
      setError('Failed to assign students');
    } finally {
      setAssigning(false);
    }
  };

  const handleCloseModal = () => {
    setShowAssignModal(false);
    setSelectedStudentIds([]);
    setError(null);
    setSearchTerm('');
  };

  const handleRemoveStudent = async (studentId: string) => {
    if (!window.confirm('Are you sure you want to remove this student from the cohort?')) {
      return;
    }

    try {
      setRemoving(studentId);
      setError(null);
      await onRemoveStudent(studentId);
      // Add student back to available list
      const student = currentStudentsData.find((s: any) => s.id === studentId);
      if (student) {
        setAvailableStudents(prev => [...prev, { ...student, status: 'available' }]);
      }
    } catch (err) {
      setError('Failed to remove student');
    } finally {
      setRemoving(null);
    }
  };

  const handleStudentToggle = (studentId: string) => {
    const isSelected = selectedStudentIds.includes(studentId);
    if (isSelected) {
      setSelectedStudentIds(prev => prev.filter(id => id !== studentId));
    } else {
      setSelectedStudentIds(prev => [...prev, studentId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedStudentIds.length === filteredStudents.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(filteredStudents.map(s => s.id));
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Current Students */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-green-50 to-green-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Users size={20} className="mr-2 text-green-600" />
                Current Students ({currentStudentsData.length})
              </h3>
              <p className="text-sm text-gray-600 mt-1">Manage students currently enrolled in this cohort</p>
            </div>
            <Buttons
              onClick={() => setShowAssignModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              <Plus size={16} />
              <span>Assign Students</span>
            </Buttons>
          </div>
        </div>

        <div className="p-6">
          {currentStudentsData.length === 0 ? (
            <div className="text-center py-8">
              <Users size={48} className="mx-auto text-gray-400 mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No Students Enrolled</h4>
              <p className="text-gray-500 mb-4">This cohort doesn't have any students enrolled yet.</p>
              <Buttons
                onClick={() => setShowAssignModal(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                <Plus size={16} />
                <span>Assign First Student</span>
              </Buttons>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Program
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Year of Study
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Joined Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Progress
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentStudentsData.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mr-4">
                            <span className="text-white font-semibold text-sm">
                              {student.name.split(' ').map((n: string) => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{student.name}</div>
                            <div className="text-sm text-gray-500">{student.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{student.program}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{student.yearOfStudy}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatDate(student.joinedAt)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div
                              className="bg-gradient-to-r from-green-500 to-blue-600 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${student.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-900">{student.progress}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Active
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Buttons
                          onClick={() => handleRemoveStudent(student.id)}
                          disabled={removing === student.id}
                          className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200 disabled:opacity-50"
                        >
                          {removing === student.id ? (
                            <RefreshCw size={16} className="animate-spin" />
                          ) : (
                            <X size={16} />
                          )}
                        </Buttons>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Assign Students Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-60 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-blue-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                    <UserPlus className="w-5 h-5 text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Assign Students</h3>
                    <p className="text-sm text-gray-600 mt-1">Select students to enroll in this cohort</p>
                  </div>
                </div>
                <Buttons 
                  onClick={handleCloseModal}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200"
                >
                  <X size={20} />
                </Buttons>
              </div>
            </div>

            <div className="p-8">
              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Students List */}
              {loadingStudents ? (
                <div className="text-center py-8">
                  <RefreshCw size={32} className="mx-auto text-gray-400 animate-spin mb-4" />
                  <p className="text-gray-600">Loading available students...</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-700">
                      Available Students ({filteredStudents.length})
                    </span>
                    {filteredStudents.length > 0 && (
                      <Buttons
                        onClick={handleSelectAll}
                        className="px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded"
                      >
                        {selectedStudentIds.length === filteredStudents.length ? 'Deselect All' : 'Select All'}
                      </Buttons>
                    )}
                  </div>

                  <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                    {filteredStudents.length === 0 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        {searchTerm ? 'No students found matching your search.' : 'No students available.'}
                      </div>
                    ) : (
                      <div className="space-y-1 p-2">
                        {filteredStudents.map((student) => {
                          const isSelected = selectedStudentIds.includes(student.id);
                          return (
                            <div
                              key={student.id}
                              className={`flex items-center p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                                isSelected
                                  ? 'bg-blue-50 border-2 border-blue-200'
                                  : 'bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                              }`}
                              onClick={() => handleStudentToggle(student.id)}
                            >
                              <div className="flex-shrink-0 mr-3">
                                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                                  isSelected
                                    ? 'bg-blue-600 border-blue-600'
                                    : 'border-gray-300'
                                }`}>
                                  {isSelected && (
                                    <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                </div>
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-sm font-medium text-gray-900 truncate">
                                    {student.name}
                                  </h4>
                                  <span className="text-xs text-gray-500">
                                    {student.studentId}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-600 truncate">
                                  {student.email}
                                </p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                    {student.program}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {student.yearOfStudy}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {selectedStudentIds.length > 0 && (
                    <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-sm font-semibold text-blue-600">{selectedStudentIds.length}</span>
                          </div>
                          <span className="text-sm font-medium text-blue-900">
                            {selectedStudentIds.length === 1 ? '1 student selected' : `${selectedStudentIds.length} students selected`}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Buttons
                            onClick={() => setSelectedStudentIds([])}
                            className="px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded"
                          >
                            Clear Selection
                          </Buttons>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="mt-8 flex justify-end space-x-3 pt-6 border-t border-gray-100">
                <Buttons
                  onClick={handleCloseModal}
                  className="px-6 py-3 border border-gray-300 rounded-lg shadow-sm text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                >
                  Cancel
                </Buttons>
                <Buttons
                  onClick={handleAssignStudents}
                  disabled={assigning || selectedStudentIds.length === 0}
                  className="px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {assigning ? (
                    <>
                      <RefreshCw size={16} className="mr-2 animate-spin" />
                      Assigning...
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} className="mr-2" />
                      Assign Students
                    </>
                  )}
                </Buttons>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle size={20} className="text-red-500 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
