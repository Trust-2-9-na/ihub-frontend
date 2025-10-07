import React, { useState, useEffect } from 'react';
import { User } from '../../types/cohort';

interface SupervisorSelectorProps {
  selectedSupervisorIds: string[];
  onSelectionChange: (supervisorIds: string[]) => void;
  error?: string;
}

export default function SupervisorSelector({ 
  selectedSupervisorIds, 
  onSelectionChange, 
  error 
}: SupervisorSelectorProps) {
  const [supervisors, setSupervisors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSupervisors();
  }, []);

  const fetchSupervisors = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockSupervisors: User[] = [
        {
          id: 'supervisor-1',
          name: 'Dr. Sarah Johnson',
          email: 'sarah.johnson@university.edu',
          role: 'supervisor',
          status: 'active',
          joinedAt: '2023-01-15T00:00:00Z',
          specialization: 'Computer Science',
          experience: '10+ years',
          department: 'Computer Science'
        },
        {
          id: 'supervisor-2',
          name: 'Prof. Michael Chen',
          email: 'michael.chen@university.edu',
          role: 'supervisor',
          status: 'active',
          joinedAt: '2022-08-20T00:00:00Z',
          specialization: 'Data Science',
          experience: '8+ years',
          department: 'Data Science'
        },
        {
          id: 'supervisor-3',
          name: 'Dr. Emily Rodriguez',
          email: 'emily.rodriguez@university.edu',
          role: 'supervisor',
          status: 'active',
          joinedAt: '2023-03-10T00:00:00Z',
          specialization: 'Software Engineering',
          experience: '12+ years',
          department: 'Engineering'
        },
        {
          id: 'supervisor-4',
          name: 'Prof. David Kim',
          email: 'david.kim@university.edu',
          role: 'supervisor',
          status: 'active',
          joinedAt: '2021-11-05T00:00:00Z',
          specialization: 'Machine Learning',
          experience: '15+ years',
          department: 'Computer Science'
        }
      ];

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      setSupervisors(mockSupervisors);
    } catch (error) {
      console.error('Error fetching supervisors:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSupervisors = supervisors.filter(supervisor =>
    supervisor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supervisor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supervisor.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSupervisorToggle = (supervisorId: string) => {
    const isSelected = selectedSupervisorIds.includes(supervisorId);
    if (isSelected) {
      onSelectionChange(selectedSupervisorIds.filter(id => id !== supervisorId));
    } else {
      onSelectionChange([...selectedSupervisorIds, supervisorId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedSupervisorIds.length === filteredSupervisors.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(filteredSupervisors.map(s => s.id));
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-slate-800 tracking-wide">
          Assign Supervisors
        </label>
        {filteredSupervisors.length > 0 && (
          <button
            type="button"
            onClick={handleSelectAll}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {selectedSupervisorIds.length === filteredSupervisors.length ? 'Deselect All' : 'Select All'}
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Search supervisors..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Supervisors List */}
      <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
        {filteredSupervisors.length === 0 ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            {searchTerm ? 'No supervisors found matching your search.' : 'No supervisors available.'}
          </div>
        ) : (
          <div className="space-y-1 p-2">
            {filteredSupervisors.map((supervisor) => {
              const isSelected = selectedSupervisorIds.includes(supervisor.id);
              return (
                <div
                  key={supervisor.id}
                  className={`flex items-center p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-blue-50 border-2 border-blue-200'
                      : 'bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                  onClick={() => handleSupervisorToggle(supervisor.id)}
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
                        {supervisor.name}
                      </h4>
                      <span className="text-xs text-gray-500">
                        {supervisor.department}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 truncate">
                      {supervisor.email}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        {supervisor.specialization}
                      </span>
                      <span className="text-xs text-gray-500">
                        {supervisor.experience}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Count */}
      {selectedSupervisorIds.length > 0 && (
        <div className="text-sm text-gray-600">
          {selectedSupervisorIds.length} supervisor{selectedSupervisorIds.length !== 1 ? 's' : ''} selected
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center space-x-1">
          <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
      )}
    </div>
  );
}
