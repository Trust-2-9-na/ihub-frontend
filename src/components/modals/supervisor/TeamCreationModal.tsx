import React, { useState, useEffect } from 'react';
import { Users, UserPlus, X, Search } from 'lucide-react';
import { Buttons } from '../../buttons/index';

interface Student {
  id: string;
  name: string;
  email: string;
  specialization: string;
  yearOfStudy: string;
  currentTeam?: string;
  status: 'available' | 'assigned' | 'busy';
}

interface TeamCreationModalProps {
  cohortId: string;
  students: Student[];
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function TeamCreationModal({ 
  cohortId, 
  students, 
  onClose, 
  onComplete 
}: TeamCreationModalProps) {
  const [teamName, setTeamName] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [saving, setSaving] = useState(false);
  const [availableStudents, setAvailableStudents] = useState<Student[]>([]);

  useEffect(() => {
    // Filter available students
    const available = students.filter(student => 
      student.status === 'available' && !student.currentTeam
    );
    setAvailableStudents(available);
  }, [students]);

  const filteredStudents = availableStudents.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.specialization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStudentToggle = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredStudents.map(s => s.id));
    }
  };

  const handleSave = async () => {
    if (!teamName.trim() || selectedStudents.length === 0) {
      alert('Please provide a team name and select at least one student.');
      return;
    }

    try {
      setSaving(true);

      // Mock API call - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Creating team:', {
        cohortId,
        teamName,
        studentIds: selectedStudents
      });

      onComplete(true);
    } catch (err) {
      console.error('Error creating team:', err);
      onComplete(false);
    } finally {
      setSaving(false);
    }
  };

  const isAllSelected = filteredStudents.length > 0 && 
                       selectedStudents.length === filteredStudents.length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Create New Team</h2>
              <p className="text-sm text-gray-600 mt-1">
                Create a team for cohort {cohortId}
              </p>
            </div>
            <Buttons onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </Buttons>
          </div>
        </div>

        {/* Team Name Input */}
        <div className="px-6 py-4 border-b border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Team Name
          </label>
          <input
            type="text"
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Enter team name..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Search */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Student Selection */}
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
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="select-all" className="text-sm font-medium text-gray-700">
                  Select all available students ({filteredStudents.length})
                </label>
              </div>
            )}

            {filteredStudents.map((student) => (
              <div
                key={student.id}
                className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  id={`student-${student.id}`}
                  checked={selectedStudents.includes(student.id)}
                  onChange={() => handleStudentToggle(student.id)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {student.name}
                    </h4>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {student.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 truncate">{student.email}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>{student.specialization}</span>
                    <span>•</span>
                    <span>{student.yearOfStudy}</span>
                  </div>
                </div>
              </div>
            ))}

            {filteredStudents.length === 0 && (
              <div className="text-center py-8">
                <Users className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No students found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm ? 'No students match your search criteria.' : 'No available students in this cohort.'}
                </p>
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
            <Buttons 
              variant="contained" 
              color="add"
              onClick={handleSave}
              disabled={!teamName.trim() || selectedStudents.length === 0 || saving}
            >
              {saving ? 'Creating...' : `Create Team with ${selectedStudents.length} Student${selectedStudents.length !== 1 ? 's' : ''}`}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
