import React, { useState, useEffect } from 'react';

import { Buttons } from '../../buttons/index';
interface Mentor {
  id: string;
  name: string;
  email: string;
  specialization: string;
  experience: string;
  department: string;
  status: 'active' | 'inactive' | 'busy';
  assignedStudents: number;
  maxStudents: number;
  performance: {
    rating: number;
    completedSessions: number;
    totalSessions: number;
    studentSatisfaction: number;
  };
  joinedAt: string;
  lastActive: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
  specialization: string;
  yearOfStudy: string;
  currentMentor?: string;
  status: 'available' | 'assigned' | 'busy';
}

interface MentorAssignmentModalProps {
  mentor: Mentor;
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function MentorAssignmentModal({ 
  mentor, 
  onClose, 
  onComplete 
}: MentorAssignmentModalProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'available' | 'assigned'>('available');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);

      // Mock data - replace with actual API call
      const mockStudents: Student[] = [
        {
          id: '1',
          name: 'Alice Johnson',
          email: 'alice.johnson@student.edu',
          specialization: 'Computer Science',
          yearOfStudy: '3rd Year',
          status: 'available'
        },
        {
          id: '2',
          name: 'Bob Smith',
          email: 'bob.smith@student.edu',
          specialization: 'Data Science',
          yearOfStudy: '2nd Year',
          status: 'available'
        },
        {
          id: '3',
          name: 'Carol Davis',
          email: 'carol.davis@student.edu',
          specialization: 'Computer Science',
          yearOfStudy: '4th Year',
          currentMentor: 'Dr. Sarah Chen',
          status: 'assigned'
        },
        {
          id: '4',
          name: 'David Wilson',
          email: 'david.wilson@student.edu',
          specialization: 'Software Engineering',
          yearOfStudy: '3rd Year',
          status: 'available'
        },
        {
          id: '5',
          name: 'Eva Brown',
          email: 'eva.brown@student.edu',
          specialization: 'Machine Learning',
          yearOfStudy: '2nd Year',
          status: 'available'
        },
        {
          id: '6',
          name: 'Frank Miller',
          email: 'frank.miller@student.edu',
          specialization: 'Computer Science',
          yearOfStudy: '4th Year',
          currentMentor: 'Prof. Michael Rodriguez',
          status: 'assigned'
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 600));
      
      setStudents(mockStudents);
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || student.status === filterStatus;
    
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
    const availableStudents = filteredStudents
      .filter(s => s.status === 'available')
      .map(s => s.id);
    
    if (selectedStudents.length === availableStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(availableStudents);
    }
  };

  const handleSave = async () => {
    if (selectedStudents.length === 0) {
      onComplete(false);
      return;
    }

    try {
      setSaving(true);

      // Check capacity
      const newTotal = mentor.assignedStudents + selectedStudents.length;
      if (newTotal > mentor.maxStudents) {
        alert(`Cannot assign ${selectedStudents.length} students. Mentor capacity would exceed limit (${mentor.maxStudents}).`);
        return;
      }

      // Mock API call - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Assigning students to mentor:', {
        mentorId: mentor.id,
        studentIds: selectedStudents
      });

      onComplete(true);
    } catch (err) {
      console.error('Error assigning students:', err);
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

  const availableStudents = filteredStudents.filter(s => s.status === 'available');
  const isAllSelected = availableStudents.length > 0 && 
                       selectedStudents.length === availableStudents.length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Assign Students to Mentor</h2>
              <p className="text-sm text-gray-600 mt-1">
                Assign students to <span className="font-semibold">{mentor.name}</span>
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

        {/* Mentor Info */}
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-200">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {mentor.name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{mentor.name}</h3>
              <p className="text-sm text-gray-600">{mentor.specialization} • {mentor.department}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Current Assignment</div>
              <div className="font-semibold text-gray-900">
                {mentor.assignedStudents}/{mentor.maxStudents} students
              </div>
            </div>
          </div>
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
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-100 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Select All */}
              {availableStudents.length > 0 && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <input
                    type="checkbox"
                    id="select-all"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="select-all" className="text-sm font-medium text-gray-700">
                    Select all available students ({availableStudents.length})
                  </label>
                </div>
              )}

              {filteredStudents.map((student) => (
                <div
                  key={student.id}
                  className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${
                    student.status === 'available' 
                      ? 'border-gray-200 hover:bg-gray-50' 
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    id={`student-${student.id}`}
                    checked={selectedStudents.includes(student.id)}
                    onChange={() => handleStudentToggle(student.id)}
                    disabled={student.status !== 'available'}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {student.name}
                      </h4>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
                        {student.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{student.email}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{student.specialization}</span>
                      <span>•</span>
                      <span>{student.yearOfStudy}</span>
                      {student.currentMentor && (
                        <>
                          <span>•</span>
                          <span>Mentor: {student.currentMentor}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {filteredStudents.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">No students found matching your criteria.</p>
                </div>
              )}
            </div>
          )}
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
              disabled={selectedStudents.length === 0 || saving}
              
            >
              {saving ? 'Assigning...' : `Assign ${selectedStudents.length} Student${selectedStudents.length !== 1 ? 's' : ''}`}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
