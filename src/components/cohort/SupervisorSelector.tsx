import React, { useState, useEffect } from 'react';
import { User } from '../../types/cohort';
import { getAllSupervisors } from '../../lib/api/users';
import { User as ApiUser } from '../../types/user';
import { Buttons } from '../buttons/index';
interface SupervisorSelectorProps {
  selectedSupervisorIds: string[];
  onSelectionChange: (supervisorIds: string[]) => void;
  error?: string;
}

// Transform API User to Supervisor format for compatibility
const transformUserToSupervisor = (user: ApiUser) => {
  const profile = user.profile || { first_name: '', last_name: '' };
  const supervisorProfile = user.supervisor_profile;
  
  console.log('🔄 Transforming user:', {
    user_id: user.user_id,
    user_uuid: user.user_uuid,
    username: user.username,
    email: user.email,
    hasProfile: !!user.profile,
    hasSupervisorProfile: !!user.supervisor_profile,
    profileData: user.profile,
    supervisorProfileData: user.supervisor_profile
  });
  
  return {
    id: user.user_id.toString(), // Use user_id instead of user_uuid for API compatibility
    name: `${profile.first_name} ${profile.last_name}`.trim() || user.username || 'Unknown Supervisor',
    email: user.email || '',
    role: 'supervisor' as const,
    status: user.is_active ? 'active' as const : 'inactive' as const,
    joinedAt: new Date().toISOString(), // API doesn't provide this
    specialization: supervisorProfile?.expertise || '',
    experience: supervisorProfile?.years_exp ? `${supervisorProfile.years_exp}+ years` : '',
    department: supervisorProfile?.department || '',
    phone: profile.phone || '',
    bio: profile.bio || '',
    maxStudents: 10, // Default value since API doesn't provide this
    currentStudents: 0 // Default value since API doesn't provide this
  };
};

export default function SupervisorSelector({ 
  selectedSupervisorIds, 
  onSelectionChange, 
  error 
}: SupervisorSelectorProps) {
  const [supervisors, setSupervisors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSupervisors();
  }, []);

  const fetchSupervisors = async () => {
    try {
      setLoading(true);
      setApiError(null);
      
      console.log('🔍 Fetching supervisors from users API...');
      const response = await getAllSupervisors();
      
      console.log('📊 Users API Response:', response);
      console.log('📊 Response structure:', {
        hasData: !!response.data,
        hasSupervisors: !!(response.data && response.data.supervisors),
        supervisorsIsArray: !!(response.data && response.data.supervisors && Array.isArray(response.data.supervisors)),
        supervisorsLength: response.data?.supervisors?.length || 0
      });
      
      // Check if response has supervisors data
      if (response.data && response.data.supervisors && Array.isArray(response.data.supervisors)) {
        console.log('✅ Supervisors fetched successfully:', response.data.supervisors.length);
        console.log('👥 Raw supervisors data:', response.data.supervisors);
        
        // Log all user roles to see what's available
        const allRoles = response.data.supervisors.map(user => ({ 
          user_id: user.user_id, 
          user_uuid: user.user_uuid,
          role: user.role,
          username: user.username,
          email: user.email,
          hasSupervisorProfile: !!user.supervisor_profile
        }));
        console.log('🎭 Available user roles:', allRoles);
        
        // Since the API endpoint is /api/admin/supervisors, all returned users should be supervisors
        // We'll trust the API endpoint and not filter by role since role is undefined
        const transformedSupervisors = response.data.supervisors
          .map(transformUserToSupervisor);
        
        console.log('🔄 Transformed supervisors:', transformedSupervisors);
        setSupervisors(transformedSupervisors);
        
        setApiError(null);
      } else {
        console.warn('⚠️ API response missing supervisors data:', response);
        setApiError('No supervisors data found in API response');
        setSupervisors([]);
      }
    } catch (error) {
      console.error('❌ Error fetching supervisors:', error);
      setApiError(error instanceof Error ? error.message : 'Network error occurred while fetching supervisors');
      setSupervisors([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredSupervisors = supervisors.filter(supervisor => {
    // Ensure supervisor object exists and has required properties
    if (!supervisor || typeof supervisor !== 'object') {
      console.warn('⚠️ Invalid supervisor object in filter:', supervisor);
      return false;
    }
    
    const name = supervisor.name || '';
    const email = supervisor.email || '';
    const specialization = supervisor.specialization || '';
    
    const searchLower = searchTerm.toLowerCase();
    
    const matches = (
      name.toLowerCase().includes(searchLower) ||
      email.toLowerCase().includes(searchLower) ||
      specialization.toLowerCase().includes(searchLower)
    );
    
    return matches;
  });

  // Only log state when there are issues
  if (supervisors.length === 0 && !loading && !apiError) {
    console.log('📋 No supervisors found in state:', {
      supervisorsCount: supervisors.length,
      filteredCount: filteredSupervisors.length,
      searchTerm,
      loading,
      apiError
    });
  }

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
        <div className="flex items-center space-x-3">
          <label className="text-sm font-semibold text-slate-800 tracking-wide">
            Assign Supervisors
          </label>
          {apiError && (
            <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full">
              API Error
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Buttons 
            variant="text" 
            color="default" 
            type="button"
            onClick={fetchSupervisors}
            disabled={loading}
            className="text-xs"
          >
            {loading ? 'Loading...' : 'Refresh'}
          </Buttons>
          {filteredSupervisors.length > 0 && (
            <Buttons 
              variant="text" 
              color="add" 
              type="button"
              onClick={handleSelectAll}
            >
              {selectedSupervisorIds.length === filteredSupervisors.length ? 'Deselect All' : 'Select All'}
            </Buttons>
          )}
        </div>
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
              // Skip supervisors without valid ID
              if (!supervisor || !supervisor.id) {
                console.warn('⚠️ Skipping supervisor without valid ID:', supervisor);
                return null;
              }
              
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
                        {supervisor.name || 'Unknown Supervisor'}
                      </h4>
                      <span className="text-xs text-gray-500">
                        {supervisor.department || 'No Department'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 truncate">
                      {supervisor.email || 'No Email'}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      {supervisor.specialization && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          {supervisor.specialization}
                        </span>
                      )}
                      {supervisor.experience && (
                        <span className="text-xs text-gray-500">
                          {supervisor.experience}
                        </span>
                      )}
                      {supervisor.maxStudents && (
                        <span className="text-xs text-gray-500">
                          • {supervisor.currentStudents || 0}/{supervisor.maxStudents} students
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
