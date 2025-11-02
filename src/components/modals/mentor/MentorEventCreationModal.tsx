import React, { useState } from 'react';
import { Calendar, Clock, Users, MapPin, X, Target } from 'lucide-react';
import { Buttons } from '../../buttons/index';

interface Student {
  id: string;
  name: string;
  email: string;
  specialization: string;
  yearOfStudy: string;
  progress: number;
  lastSubmission: string;
  status: string;
}

interface Team {
  id: string;
  name: string;
  members: string[];
  progress: number;
  status: string;
  createdAt: string;
}

interface MentorEventCreationModalProps {
  cohortId: string;
  assignedStudents: Student[];
  assignedTeams: Team[];
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function MentorEventCreationModal({ 
  cohortId, 
  assignedStudents,
  assignedTeams,
  onClose, 
  onComplete 
}: MentorEventCreationModalProps) {
  const [eventData, setEventData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    duration: '60',
    location: '',
    type: 'meeting',
    targetType: 'students', // 'students' or 'teams'
    targetIds: [] as string[],
    isRecurring: false,
    recurrenceType: 'weekly'
  });
  const [saving, setSaving] = useState(false);

  const eventTypes = [
    { value: 'meeting', label: 'Meeting' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'review', label: 'Review Session' },
    { value: 'presentation', label: 'Presentation' },
    { value: 'other', label: 'Other' }
  ];

  const recurrenceTypes = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' }
  ];

  const handleInputChange = (field: string, value: any) => {
    setEventData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTargetToggle = (targetId: string) => {
    setEventData(prev => ({
      ...prev,
      targetIds: prev.targetIds.includes(targetId)
        ? prev.targetIds.filter(id => id !== targetId)
        : [...prev.targetIds, targetId]
    }));
  };

  const handleSelectAll = () => {
    const allTargets = eventData.targetType === 'students' 
      ? assignedStudents.map(s => s.id)
      : assignedTeams.map(t => t.id);
    
    if (eventData.targetIds.length === allTargets.length) {
      setEventData(prev => ({ ...prev, targetIds: [] }));
    } else {
      setEventData(prev => ({ ...prev, targetIds: allTargets }));
    }
  };

  const handleSave = async () => {
    if (!eventData.title.trim() || !eventData.date || !eventData.time || eventData.targetIds.length === 0) {
      alert('Please fill in all required fields and select at least one target.');
      return;
    }

    try {
      setSaving(true);

      // Mock API call - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Creating mentor event:', {
        cohortId,
        ...eventData
      });

      onComplete(true);
    } catch (err) {
      console.error('Error creating event:', err);
      onComplete(false);
    } finally {
      setSaving(false);
    }
  };

  const currentTargets = eventData.targetType === 'students' ? assignedStudents : assignedTeams;
  const isAllSelected = eventData.targetIds.length === currentTargets.length && currentTargets.length > 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Create Event</h2>
              <p className="text-sm text-gray-600 mt-1">
                Schedule an event for your assigned students/teams
              </p>
            </div>
            <Buttons onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </Buttons>
          </div>
        </div>

        {/* Form */}
        <div className="px-6 py-4 max-h-96 overflow-y-auto">
          <div className="space-y-6">
            {/* Event Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event Title *
              </label>
              <input
                type="text"
                value={eventData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Enter event title..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={eventData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Enter event description..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  value={eventData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Time *
                </label>
                <input
                  type="time"
                  value={eventData.time}
                  onChange={(e) => handleInputChange('time', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Duration and Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (minutes)
                </label>
                <select
                  value={eventData.duration}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                  <option value="120">2 hours</option>
                  <option value="180">3 hours</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Type
                </label>
                <select
                  value={eventData.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {eventTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={eventData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Enter location or meeting link..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Target Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Audience *
              </label>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <Buttons variant="outlined" color="default" onClick={() => handleInputChange('targetType', 'students')}
                  className={`p-3 rounded-lg border transition-colors ${
                    eventData.targetType === 'students'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Users size={16} />
                    <span className="text-sm font-medium">Students ({assignedStudents.length})</span>
                  </div>
                </Buttons>
                <Buttons variant="outlined" color="default" onClick={() => handleInputChange('targetType', 'teams')}
                  className={`p-3 rounded-lg border transition-colors ${
                    eventData.targetType === 'teams'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Target size={16} />
                    <span className="text-sm font-medium">Teams ({assignedTeams.length})</span>
                  </div>
                </Buttons>
              </div>

              {/* Select All */}
              {currentTargets.length > 0 && (
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg mb-4">
                  <input
                    type="checkbox"
                    id="select-all"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="select-all" className="text-sm font-medium text-gray-700">
                    Select all {eventData.targetType} ({currentTargets.length})
                  </label>
                </div>
              )}

              {/* Target List */}
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {currentTargets.map((target) => (
                  <div
                    key={target.id}
                    className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      id={`target-${target.id}`}
                      checked={eventData.targetIds.includes(target.id)}
                      onChange={() => handleTargetToggle(target.id)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {eventData.targetType === 'students' ? (target as Student).name : (target as Team).name}
                      </h4>
                      {eventData.targetType === 'students' && (
                        <p className="text-sm text-gray-600 truncate">{(target as Student).specialization}</p>
                      )}
                      {eventData.targetType === 'teams' && (
                        <p className="text-sm text-gray-600 truncate">Members: {(target as Team).members.join(', ')}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recurring Event */}
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center space-x-3 mb-4">
                <input
                  type="checkbox"
                  id="recurring"
                  checked={eventData.isRecurring}
                  onChange={(e) => handleInputChange('isRecurring', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="recurring" className="text-sm font-medium text-gray-700">
                  Make this a recurring event
                </label>
              </div>
              
              {eventData.isRecurring && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Recurrence
                  </label>
                  <select
                    value={eventData.recurrenceType}
                    onChange={(e) => handleInputChange('recurrenceType', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {recurrenceTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {eventData.targetIds.length > 0 && (
              <span>
                {eventData.targetIds.length} {eventData.targetType} selected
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
              disabled={!eventData.title.trim() || !eventData.date || !eventData.time || eventData.targetIds.length === 0 || saving}
            >
              {saving ? 'Creating...' : 'Create Event'}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
