import React, { useState, useEffect } from 'react';
import { Search, UserPlus, X } from 'lucide-react';
import { Buttons } from '../../buttons/index';
import { supervisorUserApi } from '../../../lib/api/users';
import { assignMentorsToCohort } from '../../../lib/api/userAssignments';

interface Mentor {
  id: string;
  name: string;
  email: string;
  first_name?: string;
  last_name?: string;
  specialization?: string;
  department?: string;
  experience?: string;
  status?: string;
  profile_image_url?: string;
}

interface AddMentorToCohortModalProps {
  cohortId: string;
  currentMentors?: Mentor[];
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function AddMentorToCohortModal({
  cohortId,
  currentMentors = [],
  onClose,
  onComplete
}: AddMentorToCohortModalProps) {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [selectedMentors, setSelectedMentors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMentors();
  }, []);

  const fetchMentors = async () => {
    try {
      setLoading(true);

      // Fetch mentors using the supervisor API
      const response = await supervisorUserApi.getMentors();

      if (response.success && response.data && Array.isArray(response.data)) {
        // Filter out mentors already in the cohort
        const currentMentorIds = currentMentors.map(m => m.id);
        
        const availableMentors = response.data
          .filter((mentor: any) => !currentMentorIds.includes(mentor.user_id?.toString() || mentor.id))
          .map((mentor: any) => {
            const profile = mentor.profile || {};
            const mentorProfile = mentor.mentor_profile || {};
            
            return {
              id: mentor.user_id?.toString() || mentor.id,
              name: mentor.username || `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Unnamed Mentor',
              first_name: profile.first_name || '',
              last_name: profile.last_name || '',
              email: mentor.email || '',
              specialization: mentorProfile.expertise || mentor.specialization || 'General',
              department: mentorProfile.department || mentor.department || 'N/A',
              experience: mentorProfile.years_exp?.toString() || mentor.experience || 'N/A',
              status: mentor.is_active ? 'active' : 'inactive',
              profile_image_url: mentor.profile_image_url
            };
          });

        setMentors(availableMentors);
      }
    } catch (err) {
      console.error('Error fetching mentors:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredMentors = mentors.filter(mentor => {
    const searchLower = searchTerm.toLowerCase();
    return mentor.name.toLowerCase().includes(searchLower) ||
      mentor.email.toLowerCase().includes(searchLower) ||
      mentor.specialization?.toLowerCase().includes(searchLower) ||
      mentor.department?.toLowerCase().includes(searchLower);
  });

  const handleMentorToggle = (mentorId: string) => {
    setSelectedMentors(prev =>
      prev.includes(mentorId)
        ? prev.filter(id => id !== mentorId)
        : [...prev, mentorId]
    );
  };

  const handleSelectAll = () => {
    if (selectedMentors.length === filteredMentors.length) {
      setSelectedMentors([]);
    } else {
      setSelectedMentors(filteredMentors.map(m => m.id));
    }
  };

  const handleAdd = async () => {
    if (selectedMentors.length === 0) {
      onComplete(false);
      return;
    }

    try {
      setSaving(true);

      console.log('Adding mentors to cohort:', {
        cohortId,
        mentorIds: selectedMentors
      });

      // Call the API to assign mentors to the cohort
      const response = await assignMentorsToCohort(cohortId, selectedMentors);

      if (response.success) {
        console.log('✅ Mentors assigned successfully:', response.message);
        onComplete(true);
      } else {
        console.error('❌ Failed to assign mentors:', response.message);
        onComplete(false);
      }
    } catch (err) {
      console.error('Error adding mentors:', err);
      onComplete(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Add Mentors to Cohort</h2>
              <p className="text-sm text-gray-600 mt-1">
                Select mentors to add to this cohort
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search mentors by name, email, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Mentors List */}
        <div className="px-6 py-4 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-20 bg-gray-100 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Select All */}
              {filteredMentors.length > 0 && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <input
                    type="checkbox"
                    id="select-all"
                    checked={selectedMentors.length === filteredMentors.length && filteredMentors.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="select-all" className="text-sm font-medium text-gray-700 cursor-pointer">
                    Select all ({filteredMentors.length} mentors)
                  </label>
                </div>
              )}

              {filteredMentors.map((mentor) => (
                <div
                  key={mentor.id}
                  className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => handleMentorToggle(mentor.id)}
                >
                  <input
                    type="checkbox"
                    id={`mentor-${mentor.id}`}
                    checked={selectedMentors.includes(mentor.id)}
                    onChange={() => handleMentorToggle(mentor.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    {mentor.profile_image_url ? (
                      <img
                        src={mentor.profile_image_url}
                        alt={mentor.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-purple-600 font-bold text-sm">
                        {mentor.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {(mentor.first_name || mentor.last_name)
                          ? `${mentor.first_name || ''} ${mentor.last_name || ''}`.trim()
                          : mentor.name}
                      </h4>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Mentor
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{mentor.email}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{mentor.specialization}</span>
                      <span>•</span>
                      <span>{mentor.department}</span>
                    </div>
                  </div>
                </div>
              ))}

              {filteredMentors.length === 0 && !loading && (
                <div className="text-center py-8">
                  <p className="text-gray-500">
                    {searchTerm ? 'No mentors found matching your search.' : 'No available mentors to add.'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {selectedMentors.length > 0 && (
              <span>
                {selectedMentors.length} mentor{selectedMentors.length !== 1 ? 's' : ''} selected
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
              onClick={handleAdd}
              disabled={selectedMentors.length === 0 || saving}
            >
              <UserPlus size={16} className="mr-2" />
              {saving ? 'Adding...' : `Add ${selectedMentors.length} Mentor${selectedMentors.length !== 1 ? 's' : ''}`}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}

