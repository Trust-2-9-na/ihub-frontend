import React, { useState, useEffect } from 'react';
import { Users, UserPlus, X, Search, Crown } from 'lucide-react';
import { Buttons } from '../../buttons/index';
import { supervisorTeamApi, Team } from '../../../lib/api/teams';

interface Student {
  id: string;
  name: string;
  email: string;
  program?: string;
  specialization?: string;
  yearOfStudy: string;
  currentTeam?: string;
  status: string;
}

interface UpdateTeamModalProps {
  team: Team;
  cohortId: string;
  cohortName?: string;
  students: Student[];
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function UpdateTeamModal({
  team,
  cohortId,
  cohortName,
  students,
  onClose,
  onComplete
}: UpdateTeamModalProps) {
  const [teamName, setTeamName] = useState(team.name || '');
  const [teamDescription, setTeamDescription] = useState(team.description || '');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [teamLeader, setTeamLeader] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [saving, setSaving] = useState(false);
  const [availableStudents, setAvailableStudents] = useState<Student[]>([]);

  // Initialize form with team data
  useEffect(() => {
    // Set team name and description
    setTeamName(team.name || '');
    setTeamDescription(team.description || '');

    // Get current team member IDs
    const currentMemberIds = team.members?.map(m => m.user_id.toString()) || [];
    setSelectedStudents(currentMemberIds);

    // Find leader (usually the first member or someone with leader role)
    const leader = team.members?.find(m => m.role === 'leader') || team.members?.[0];
    if (leader) {
      setTeamLeader(leader.user_id.toString());
    }

    // Show all students from the cohort
    const available = students.filter(student => {
      // Include students that are already in this team
      if (currentMemberIds.includes(student.id)) {
        return true;
      }
      // Exclude students that are in other teams
      if (student.currentTeam && student.currentTeam !== team.team_id.toString()) {
        return false;
      }
      // Show only active students
      return student.status === 'active';
    });
    setAvailableStudents(available);
  }, [team, students]);

  const filteredStudents = availableStudents.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (student.program?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
    (student.specialization?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
  );

  const handleStudentToggle = (studentId: string) => {
    setSelectedStudents(prev => {
      const isRemoving = prev.includes(studentId);
      if (isRemoving) {
        // If removing the team leader, clear it
        if (teamLeader === studentId) {
          setTeamLeader('');
        }
        return prev.filter(id => id !== studentId);
      } else {
        return [...prev, studentId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([]);
      setTeamLeader(''); // Clear team leader if all students are deselected
    } else {
      setSelectedStudents(filteredStudents.map(s => s.id));
    }
  };

  // Get selected students as objects
  const getSelectedStudentObjects = () => {
    return availableStudents.filter(s => selectedStudents.includes(s.id));
  };

  const handleSave = async () => {
    if (!teamName.trim() || selectedStudents.length === 0) {
      alert('Please provide a team name and select at least one student.');
      return;
    }

    if (!teamLeader) {
      alert('Please select a team leader from the selected students.');
      return;
    }

    try {
      setSaving(true);

      // Prepare API request data
      const memberIDs = selectedStudents
        .filter(id => id !== teamLeader) // Exclude leader from memberIDs
        .map(id => parseInt(id, 10));

      const teamData = {
        team_id: team.team_id,
        name: teamName.trim(),
        description: teamDescription.trim() || `Team updated for ${cohortName || `cohort ${cohortId}`}`,
        leader_id: parseInt(teamLeader, 10),
        member_ids: memberIDs
      };

      console.log('📤 Updating team with data:', teamData);

      const result = await supervisorTeamApi.updateTeam(teamData);

      if (result.success) {
        console.log('Team updated successfully:', result.message);
        onComplete(true);
      } else {
        console.error('Failed to update team:', result.message);
        alert(`Failed to update team: ${result.message}`);
        onComplete(false);
      }
    } catch (err) {
      console.error('Error updating team:', err);
      alert(`Error updating team: ${err instanceof Error ? err.message : 'Unknown error'}`);
      onComplete(false);
    } finally {
      setSaving(false);
    }
  };

  const isAllSelected = filteredStudents.length > 0 &&
    selectedStudents.length === filteredStudents.length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Update Team</h2>
              <p className="text-sm text-gray-600 mt-1">
                Update team details for {cohortName || `cohort ${cohortId}`}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Team Name, Description and Search - Scrollable container */}
        <div className="flex-shrink-0 border-b border-gray-200">
          <div className="px-6 py-4">
            <div className="grid grid-cols-2 gap-4 mb-4">
              {/* Team Name */}
              <div>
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Students
                </label>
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
            </div>
            {/* Team Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={teamDescription}
                onChange={(e) => setTeamDescription(e.target.value)}
                placeholder="Enter team description..."
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          {selectedStudents.length > 0 && (
            <div className="px-6 py-4 bg-blue-50 border-t border-blue-200">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Crown className="mr-2 text-yellow-600" size={16} />
                Team Leader
              </label>
              <select
                value={teamLeader}
                onChange={(e) => setTeamLeader(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="">Select a team leader...</option>
                {getSelectedStudentObjects().map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Student Selection - Scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {filteredStudents.length > 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {/* Select All Header */}
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="select-all"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                  />
                  <label htmlFor="select-all" className="text-sm font-semibold text-gray-700 cursor-pointer">
                    Select all ({filteredStudents.length} students)
                  </label>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="w-12 px-6 py-3 text-left">
                        <span className="sr-only">Select</span>
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Student Name
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Email
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Program
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Year
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredStudents.map((student) => (
                      <tr 
                        key={student.id}
                        className={`hover:bg-gray-50 transition-colors ${
                          selectedStudents.includes(student.id) ? 'bg-blue-50' : ''
                        }`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            id={`student-${student.id}`}
                            checked={selectedStudents.includes(student.id)}
                            onChange={() => handleStudentToggle(student.id)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="font-semibold text-gray-900">
                              {student.name}
                            </div>
                            {teamLeader === student.id && (
                              <Crown className="ml-2 text-yellow-600" size={16} />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {student.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {student.program || student.specialization || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          Year {student.yearOfStudy}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                            {student.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
              <Users className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No students found</h3>
              <p className="text-sm text-gray-500">
                {searchTerm ? 'No students match your search criteria. Try a different search term.' : 'No available students in this cohort.'}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between flex-shrink-0">
          <div className="text-sm text-gray-600">
            {selectedStudents.length > 0 && (
              <span>
                {selectedStudents.length} student{selectedStudents.length !== 1 ? 's' : ''} selected
                {teamLeader && (
                  <span className="ml-2 text-blue-600 font-semibold">
                    • Leader: {getSelectedStudentObjects().find(s => s.id === teamLeader)?.name}
                  </span>
                )}
              </span>
            )}
          </div>
          <div className="flex space-x-3">
            <Buttons onClick={onClose} variant="outlined">
              Cancel
            </Buttons>
            <Buttons
              variant="contained"
              color="add"
              onClick={handleSave}
              disabled={!teamName.trim() || selectedStudents.length === 0 || !teamLeader || saving}
            >
              {saving ? 'Updating...' : `Update Team with ${selectedStudents.length} Student${selectedStudents.length !== 1 ? 's' : ''}`}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
