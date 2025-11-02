import React, { useState } from 'react';
import { apiClient } from '../../../lib/api/apiClient';
import { Buttons } from '../../buttons/index';

interface MentorAssignmentModalProps {
  cohortId: string;
  mentors: any[];
  students: any[];
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function MentorAssignmentModal({ 
  cohortId,
  mentors,
  students,
  onClose, 
  onComplete 
}: MentorAssignmentModalProps) {
  const [selectedMentor, setSelectedMentor] = useState<string>('');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'available' | 'assigned'>('available');

  const filteredStudents = students.filter((student: any) => {
    const matchesSearch = (student.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (student.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // Map 'active' status to 'available' for filtering purposes
    const studentStatus = (student.status === 'active' ? 'available' : (student.status || 'available')) as string;
    const matchesStatus = filterStatus === 'all' || studentStatus === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const handleStudentToggle = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    // Get all filtered student IDs as strings
    const allFilteredStudentIds = filteredStudents.map(s => String(s.id));
    
    // Check if all filtered students are already selected
    const allSelected = allFilteredStudentIds.length > 0 && 
                       allFilteredStudentIds.every(id => selectedStudents.includes(id));
    
    if (allSelected) {
      // Deselect all filtered students
      setSelectedStudents(prev => prev.filter(id => !allFilteredStudentIds.includes(id)));
    } else {
      // Select all filtered students (merge with existing selections)
      setSelectedStudents(prev => {
        const newSelection = [...prev];
        allFilteredStudentIds.forEach(id => {
          if (!newSelection.includes(id)) {
            newSelection.push(id);
          }
        });
        return newSelection;
      });
    }
  };

  const handleSave = async () => {
    if (!selectedMentor || selectedStudents.length === 0) {
      alert('Please select a mentor and at least one student');
      onComplete(false);
      return;
    }

    try {
      setSaving(true);
      const numericCohortId = parseInt(cohortId);
      const numericMentorId = parseInt(selectedMentor);
      const numericStudentIds = selectedStudents.map(id => parseInt(id));
      
      // Get mentor name for the message
      const mentorData = mentors.find((m: any) => String(m.id) === selectedMentor);
      const mentorName = mentorData?.name || 'mentor';
      
      const requestBody = {
        cohort_id: numericCohortId,
        mentor_id: numericMentorId,
        student_ids: numericStudentIds
      };
      
      console.log('📤 Assigning students to mentor:', {
        url: '/api/supervisor/assign',
        body: requestBody,
        cohortId: numericCohortId,
        mentorId: numericMentorId,
        studentIds: numericStudentIds,
        mentorName
      });
      
      const response = await apiClient.post('/api/supervisor/assign', requestBody, {
        requireAuth: true
      });
      
      console.log('📥 Assignment response:', {
        success: response.success,
        status: response.status,
        message: response.message,
        data: response.data
      });
      
      if (response.success) {
        console.log('✅ Students assigned successfully:', response.data);
        
        // Extract assigned and skipped counts from response
        const responseData = response.data || {};
        const assigned = responseData.assigned || [];
        const skipped = responseData.skipped || [];
        
        // Build message based on results
        let message = '';
        if (assigned.length > 0 && skipped.length === 0) {
          // All students were newly assigned
          message = `Successfully assigned ${assigned.length} student(s) to mentor ${mentorName}`;
        } else if (assigned.length > 0 && skipped.length > 0) {
          // Some were assigned, some were already assigned
          message = `Assigned ${assigned.length} student(s) to mentor ${mentorName}. ${skipped.length} student(s) were already assigned to this mentor.`;
        } else if (assigned.length === 0 && skipped.length > 0) {
          // All students were already assigned
          message = `All ${skipped.length} student(s) are already assigned to mentor ${mentorName}`;
        } else {
          // Fallback message
          message = `Successfully assigned ${numericStudentIds.length} student(s) to mentor ${mentorName}`;
        }
        
        alert(message);
        onComplete(true);
      } else {
        console.error('❌ Assignment failed:', response);
        alert(response.message || 'Failed to assign students. Please check the console for details.');
        onComplete(false);
      }
    } catch (err: any) {
      console.error('❌ Error assigning students:', err);
      console.error('Error details:', {
        message: err?.message,
        stack: err?.stack,
        response: err?.response
      });
      alert(`An error occurred while assigning students: ${err?.message || 'Unknown error'}`);
      onComplete(false);
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800';
      case 'assigned':
        return 'bg-blue-100 text-blue-800';
      case 'busy':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const availableStudents = filteredStudents.filter((s: any) => {
    const status = s.status === 'active' ? 'available' : (s.status || 'available');
    return status === 'available';
  });
  
  // Check if all filtered students are selected
  const allFilteredStudentIds = filteredStudents.map(s => String(s.id));
  const isAllSelected = allFilteredStudentIds.length > 0 && 
                       allFilteredStudentIds.every(id => selectedStudents.includes(id));
  const selectedMentorData = mentors.find((m: any) => String(m.id) === selectedMentor);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Assign Students to Mentor</h2>
              <p className="text-sm text-gray-600 mt-1">
                Select a mentor and students to assign
              </p>
            </div>
            <Buttons onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Buttons>
          </div>
        </div>

        {/* Mentor Selection */}
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-200">
          <div className="mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Mentor *
            </label>
            <select
              value={selectedMentor}
              onChange={(e) => setSelectedMentor(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Choose a mentor...</option>
              {mentors.map((mentor: any) => (
                <option key={mentor.id} value={mentor.id}>
                  {mentor.name} {mentor.email ? `(${mentor.email})` : ''}
                </option>
              ))}
            </select>
          </div>
          {selectedMentorData && (
            <div className="flex items-center space-x-4 mt-2">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">
                  {(selectedMentorData.name || '').split(' ').map((n: string) => n[0]).join('')}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{selectedMentorData.name}</h3>
                <p className="text-sm text-gray-600">{selectedMentorData.email || ''}</p>
              </div>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="sm:w-48">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="available">Available Only</option>
                <option value="assigned">Assigned Only</option>
                <option value="all">All Students</option>
              </select>
            </div>
          </div>
        </div>

        {/* Student List */}
        <div className="px-6 py-4 max-h-96 overflow-y-auto">
          <div className="space-y-3">
              {/* Select All */}
              {filteredStudents.length > 0 && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <input
                    type="checkbox"
                    id="select-all"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                  />
                  <label htmlFor="select-all" className="text-sm font-medium text-gray-700 cursor-pointer">
                    Select all students ({filteredStudents.length})
                  </label>
                </div>
              )}

              {filteredStudents.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <input
                    type="checkbox"
                    id={`student-${student.id}`}
                    checked={selectedStudents.includes(String(student.id))}
                    onChange={() => handleStudentToggle(String(student.id))}
                    disabled={false}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {student.name || 'Unnamed Student'}
                      </h4>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status || 'available')}`}>
                        {student.status || 'available'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{student.email || ''}</p>
                    {student.program && (
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>{student.program}</span>
                        {student.yearOfStudy && (
                          <>
                            <span>•</span>
                            <span>{student.yearOfStudy}</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {filteredStudents.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">No students found matching your criteria.</p>
                </div>
              )}
            </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {selectedStudents.length > 0 && (
              <span>
                {selectedStudents.length} student{selectedStudents.length !== 1 ? 's' : ''} selected
              </span>
            )}
          </div>
          <div className="flex space-x-3">
            <Buttons onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Cancel
            </Buttons>
            <Buttons variant="contained" color="add" onClick={handleSave}
              disabled={!selectedMentor || selectedStudents.length === 0 || saving}
            >
              {saving ? 'Assigning...' : `Assign ${selectedStudents.length} Student${selectedStudents.length !== 1 ? 's' : ''}`}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
