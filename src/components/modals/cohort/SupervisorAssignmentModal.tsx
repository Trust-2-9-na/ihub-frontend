import React, { useState, useEffect } from 'react';
import { Cohort, User } from '../../../types/cohort';
import { adminUserApi } from '../../../lib/api/users';

import { Buttons } from '../../buttons/index';
interface SupervisorAssignmentModalProps {
  cohort: Cohort;
  onClose: () => void;
  onAssign: (supervisorIds: string[]) => Promise<boolean>;
}

export default function SupervisorAssignmentModal({ 
  cohort, 
  onClose, 
  onAssign 
}: SupervisorAssignmentModalProps) {
  const [supervisors, setSupervisors] = useState<User[]>([]);
  const [selectedSupervisorIds, setSelectedSupervisorIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSupervisors();
    // Initialize with current supervisors
    setSelectedSupervisorIds(cohort.supervisorIds || []);
  }, [cohort]);

  const fetchSupervisors = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Fetching supervisors from API...');
      const response = await adminUserApi.getSupervisors();
      
      if (response.success && response.data) {
        console.log('✅ Supervisors fetched successfully:', response.data);
        setSupervisors(response.data);
      } else {
        console.error('❌ Failed to fetch supervisors:', response.message);
        setError(response.message || 'Failed to fetch supervisors');
      }
    } catch (err) {
      console.error('❌ Error fetching supervisors:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while fetching supervisors');
    } finally {
      setLoading(false);
    }
  };

  const filteredSupervisors = supervisors.filter(supervisor =>
    `${supervisor.firstName} ${supervisor.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supervisor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supervisor.expertise?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supervisor.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSupervisorToggle = (supervisorId: string) => {
    const isSelected = selectedSupervisorIds.includes(supervisorId);
    if (isSelected) {
      setSelectedSupervisorIds(selectedSupervisorIds.filter(id => id !== supervisorId));
    } else {
      setSelectedSupervisorIds([...selectedSupervisorIds, supervisorId]);
    }
  };

  const handleSelectAll = () => {
    if (selectedSupervisorIds.length === filteredSupervisors.length) {
      setSelectedSupervisorIds([]);
    } else {
      setSelectedSupervisorIds(filteredSupervisors.map(s => s.id));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const success = await onAssign(selectedSupervisorIds);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error('Error assigning supervisors:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 overflow-y-auto h-full w-full z-50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative mx-auto w-full max-w-4xl shadow-2xl rounded-2xl bg-white border border-gray-200">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Assign Supervisors</h3>
                <p className="text-sm text-gray-600">Assign supervisors to {cohort.name}</p>
              </div>
            </div>
            <Buttons onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200 p-2 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Buttons>
          </div>

          {/* Content */}
          <div className="space-y-6">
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
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Select All */}
            {filteredSupervisors.length > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  {filteredSupervisors.length} supervisor{filteredSupervisors.length !== 1 ? 's' : ''} available
                </span>
                <Buttons variant="text" color="add" type="button"
                  onClick={handleSelectAll}
                  
                >
                  {selectedSupervisorIds.length === filteredSupervisors.length ? 'Deselect All' : 'Select All'}
                </Buttons>
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-red-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h4 className="text-sm font-medium text-red-800">Error loading supervisors</h4>
                    <p className="text-sm text-red-600 mt-1">{error}</p>
                    <Buttons variant="text" color="error" onClick={fetchSupervisors}
                      
                    >
                      Try again
                    </Buttons>
                  </div>
                </div>
              </div>
            )}

            {/* Supervisors List */}
            <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-xl">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-sm text-gray-500">Loading supervisors...</p>
                </div>
              ) : filteredSupervisors.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <p className="text-sm">
                    {searchTerm ? 'No supervisors found matching your search.' : 'No supervisors available.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-2 p-4">
                  {filteredSupervisors.map((supervisor) => {
                    const isSelected = selectedSupervisorIds.includes(supervisor.id);
                    return (
                      <div
                        key={supervisor.id}
                        className={`flex items-center p-4 rounded-xl cursor-pointer transition-all duration-200 ${
                          isSelected
                            ? 'bg-blue-50 border-2 border-blue-200'
                            : 'bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                        }`}
                        onClick={() => handleSupervisorToggle(supervisor.id)}
                      >
                        <div className="flex-shrink-0 mr-4">
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            isSelected
                              ? 'bg-blue-600 border-blue-600'
                              : 'border-gray-300'
                          }`}>
                            {isSelected && (
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-semibold text-gray-900 truncate">
                              {supervisor.firstName} {supervisor.lastName}
                            </h4>
                            <span className="text-xs text-gray-500">
                              {supervisor.department || 'N/A'}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 truncate">
                            {supervisor.email}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            {supervisor.expertise && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                {supervisor.expertise}
                              </span>
                            )}
                            {supervisor.yearsExp && (
                              <span className="text-xs text-gray-500">
                                {supervisor.yearsExp}+ years
                              </span>
                            )}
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
              <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                {selectedSupervisorIds.length} supervisor{selectedSupervisorIds.length !== 1 ? 's' : ''} selected
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 pt-8 border-t border-gray-200 mt-8">
            <Buttons type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-md"
            >
              Cancel
            </Buttons>
            <Buttons type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5"
            >
              {saving ? (
                <div className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Assigning...
                </div>
              ) : (
                'Assign Supervisors'
              )}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
