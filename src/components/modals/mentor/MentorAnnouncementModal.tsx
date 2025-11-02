import React, { useState } from 'react';
import { Bell, AlertTriangle, Info, CheckCircle, X, Users, Target } from 'lucide-react';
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

interface MentorAnnouncementModalProps {
  cohortId: string;
  assignedStudents: Student[];
  assignedTeams: Team[];
  onClose: () => void;
  onComplete: (success: boolean) => void;
}

export default function MentorAnnouncementModal({ 
  cohortId, 
  assignedStudents,
  assignedTeams,
  onClose, 
  onComplete 
}: MentorAnnouncementModalProps) {
  const [announcementData, setAnnouncementData] = useState({
    title: '',
    content: '',
    priority: 'medium',
    targetType: 'students', // 'students' or 'teams'
    targetIds: [] as string[],
    sendEmail: false,
    scheduleFor: '',
    isScheduled: false
  });
  const [saving, setSaving] = useState(false);

  const priorities = [
    { value: 'low', label: 'Low', icon: Info, color: 'text-green-600' },
    { value: 'medium', label: 'Medium', icon: Bell, color: 'text-yellow-600' },
    { value: 'high', label: 'High', icon: AlertTriangle, color: 'text-red-600' }
  ];

  const handleInputChange = (field: string, value: any) => {
    setAnnouncementData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTargetToggle = (targetId: string) => {
    setAnnouncementData(prev => ({
      ...prev,
      targetIds: prev.targetIds.includes(targetId)
        ? prev.targetIds.filter(id => id !== targetId)
        : [...prev.targetIds, targetId]
    }));
  };

  const handleSelectAll = () => {
    const allTargets = announcementData.targetType === 'students' 
      ? assignedStudents.map(s => s.id)
      : assignedTeams.map(t => t.id);
    
    if (announcementData.targetIds.length === allTargets.length) {
      setAnnouncementData(prev => ({ ...prev, targetIds: [] }));
    } else {
      setAnnouncementData(prev => ({ ...prev, targetIds: allTargets }));
    }
  };

  const handleSave = async () => {
    if (!announcementData.title.trim() || !announcementData.content.trim() || announcementData.targetIds.length === 0) {
      alert('Please fill in all required fields and select at least one target.');
      return;
    }

    try {
      setSaving(true);

      // Mock API call - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Creating mentor announcement:', {
        cohortId,
        ...announcementData
      });

      onComplete(true);
    } catch (err) {
      console.error('Error creating announcement:', err);
      onComplete(false);
    } finally {
      setSaving(false);
    }
  };

  const currentTargets = announcementData.targetType === 'students' ? assignedStudents : assignedTeams;
  const isAllSelected = announcementData.targetIds.length === currentTargets.length && currentTargets.length > 0;
  const selectedPriority = priorities.find(p => p.value === announcementData.priority);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Create Announcement</h2>
              <p className="text-sm text-gray-600 mt-1">
                Send an announcement to your assigned students/teams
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
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                value={announcementData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Enter announcement title..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <div className="grid grid-cols-3 gap-3">
                {priorities.map((priority) => {
                  const Icon = priority.icon;
                  return (
                    <Buttons variant="outlined" color="default" key={priority.value}
                      onClick={() => handleInputChange('priority', priority.value)}
                      className={`flex items-center space-x-2 p-3 rounded-lg border transition-colors ${
                        announcementData.priority === priority.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <Icon size={16} className={priority.color} />
                      <span className="text-sm font-medium text-gray-700">{priority.label}</span>
                    </Buttons>
                  );
                })}
              </div>
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content *
              </label>
              <textarea
                value={announcementData.content}
                onChange={(e) => handleInputChange('content', e.target.value)}
                placeholder="Enter announcement content..."
                rows={4}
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
                    announcementData.targetType === 'students'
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
                    announcementData.targetType === 'teams'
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
                    Select all {announcementData.targetType} ({currentTargets.length})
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
                      checked={announcementData.targetIds.includes(target.id)}
                      onChange={() => handleTargetToggle(target.id)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {announcementData.targetType === 'students' ? (target as Student).name : (target as Team).name}
                      </h4>
                      {announcementData.targetType === 'students' && (
                        <p className="text-sm text-gray-600 truncate">{(target as Student).specialization}</p>
                      )}
                      {announcementData.targetType === 'teams' && (
                        <p className="text-sm text-gray-600 truncate">Members: {(target as Team).members.join(', ')}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Additional Options */}
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-sm font-medium text-gray-700 mb-4">Additional Options</h3>
              
              <div className="space-y-4">
                {/* Send Email */}
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="sendEmail"
                    checked={announcementData.sendEmail}
                    onChange={(e) => handleInputChange('sendEmail', e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="sendEmail" className="text-sm font-medium text-gray-700">
                    Send email notification to recipients
                  </label>
                </div>

                {/* Schedule */}
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="schedule"
                    checked={announcementData.isScheduled}
                    onChange={(e) => handleInputChange('isScheduled', e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="schedule" className="text-sm font-medium text-gray-700">
                    Schedule for later
                  </label>
                </div>

                {announcementData.isScheduled && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Schedule Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={announcementData.scheduleFor}
                      onChange={(e) => handleInputChange('scheduleFor', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {selectedPriority && (
              <div className="flex items-center space-x-2">
                <selectedPriority.icon size={16} className={selectedPriority.color} />
                <span>{selectedPriority.label} Priority</span>
                {announcementData.targetIds.length > 0 && (
                  <span>• {announcementData.targetIds.length} {announcementData.targetType} selected</span>
                )}
              </div>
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
              disabled={!announcementData.title.trim() || !announcementData.content.trim() || announcementData.targetIds.length === 0 || saving}
            >
              {saving ? 'Creating...' : announcementData.isScheduled ? 'Schedule Announcement' : 'Send Announcement'}
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
