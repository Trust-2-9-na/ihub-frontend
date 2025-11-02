import React, { useState } from 'react';

interface NotificationPreferencesProps {
  preferences: {
    types: {
      proposal: boolean;
      message: boolean;
      deadline: boolean;
      system: boolean;
    };
    frequency: 'immediate' | 'daily' | 'weekly';
    quietHours: {
      enabled: boolean;
      start: string;
      end: string;
    };
  };
  onPreferencesChange: (preferences: any) => void;
}

export function NotificationPreferences({
  preferences,
  onPreferencesChange
}: NotificationPreferencesProps) {
  const [localPreferences, setLocalPreferences] = useState(preferences);

  const handleTypeChange = (type: keyof typeof preferences.types, value: boolean) => {
    const newPreferences = {
      ...localPreferences,
      types: { ...localPreferences.types, [type]: value }
    };
    setLocalPreferences(newPreferences);
    onPreferencesChange(newPreferences);
  };

  const handleFrequencyChange = (frequency: 'immediate' | 'daily' | 'weekly') => {
    const newPreferences = { ...localPreferences, frequency };
    setLocalPreferences(newPreferences);
    onPreferencesChange(newPreferences);
  };

  const handleQuietHoursChange = (quietHours: typeof preferences.quietHours) => {
    const newPreferences = { ...localPreferences, quietHours };
    setLocalPreferences(newPreferences);
    onPreferencesChange(newPreferences);
  };

  const typeOptions = [
    {
      key: 'proposal' as const,
      label: 'Proposal Updates',
      description: 'Notifications about proposal status changes, reviews, and submissions'
    },
    {
      key: 'message' as const,
      label: 'Messages',
      description: 'New messages and conversation updates'
    },
    {
      key: 'deadline' as const,
      label: 'Deadlines',
      description: 'Reminders about upcoming deadlines and important dates'
    },
    {
      key: 'system' as const,
      label: 'System Updates',
      description: 'System maintenance, updates, and announcements'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Notification Types */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Types</h3>
        <div className="space-y-3">
          {typeOptions.map((option) => (
            <div key={option.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="text-sm font-medium text-gray-900">{option.label}</h4>
                <p className="text-xs text-gray-600">{option.description}</p>
              </div>
              
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={localPreferences.types[option.key]}
                  onChange={(e) => handleTypeChange(option.key, e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Frequency */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Frequency</h3>
        <div className="space-y-3">
          {[
            { value: 'immediate', label: 'Immediate', description: 'Receive notifications as they happen' },
            { value: 'daily', label: 'Daily Digest', description: 'Receive a summary once per day' },
            { value: 'weekly', label: 'Weekly Summary', description: 'Receive a summary once per week' }
          ].map((option) => (
            <label key={option.value} className="flex items-center p-4 bg-gray-50 rounded-lg cursor-pointer">
              <input
                type="radio"
                name="frequency"
                value={option.value}
                checked={localPreferences.frequency === option.value}
                onChange={(e) => handleFrequencyChange(e.target.value as any)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
              />
              <div className="ml-3">
                <div className="text-sm font-medium text-gray-900">{option.label}</div>
                <div className="text-xs text-gray-600">{option.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Quiet Hours */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quiet Hours</h3>
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-medium text-gray-900">Enable Quiet Hours</h4>
              <p className="text-xs text-gray-600">Pause notifications during specified hours</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={localPreferences.quietHours.enabled}
                onChange={(e) => handleQuietHoursChange({
                  ...localPreferences.quietHours,
                  enabled: e.target.checked
                })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
          
          {localPreferences.quietHours.enabled && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Start Time</label>
                <input
                  type="time"
                  value={localPreferences.quietHours.start}
                  onChange={(e) => handleQuietHoursChange({
                    ...localPreferences.quietHours,
                    start: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">End Time</label>
                <input
                  type="time"
                  value={localPreferences.quietHours.end}
                  onChange={(e) => handleQuietHoursChange({
                    ...localPreferences.quietHours,
                    end: e.target.value
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
