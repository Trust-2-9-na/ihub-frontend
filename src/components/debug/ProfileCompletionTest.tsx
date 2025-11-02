"use client";
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { isProfileComplete, getMissingProfileFields, getProfileCompletionMessage } from '../../lib/utils/profileCompletion';

export default function ProfileCompletionTest() {
  const { user } = useAuth();
  const [showDetails, setShowDetails] = useState(false);

  if (!user) {
    return (
      <div className="p-4 bg-red-100 border border-red-300 rounded-lg">
        <h3 className="text-red-800 font-semibold">No User Data</h3>
        <p className="text-red-600">Please log in to test profile completion.</p>
      </div>
    );
  }

  const isComplete = isProfileComplete(user);
  const missingFields = getMissingProfileFields(user);
  const message = getProfileCompletionMessage(user);

  return (
    <div className="p-4 bg-white border border-gray-300 rounded-lg shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Profile Completion Test</h3>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-blue-600 hover:text-blue-800 text-sm"
        >
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isComplete ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className={`font-medium ${isComplete ? 'text-green-700' : 'text-red-700'}`}>
            {isComplete ? 'Profile Complete' : 'Profile Incomplete'}
          </span>
        </div>

        <div className="text-sm text-gray-600">
          <p><strong>User Role:</strong> {user.role}</p>
          <p><strong>Message:</strong> {message}</p>
        </div>

        {showDetails && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Profile Data:</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><strong>First Name:</strong> {user.first_name || '❌ Missing'}</div>
              <div><strong>Last Name:</strong> {user.last_name || '❌ Missing'}</div>
              <div><strong>Phone:</strong> {user.phone || '❌ Missing'}</div>
              <div><strong>Address:</strong> {user.address || '❌ Missing'}</div>
              <div><strong>Bio:</strong> {user.bio || '❌ Missing'}</div>
              
              {user.role === 'student' && (
                <>
                  <div><strong>School:</strong> {user.school || '❌ Missing'}</div>
                  <div><strong>Program:</strong> {user.program || '❌ Missing'}</div>
                  <div><strong>Year of Study:</strong> {user.year_of_study || '❌ Missing'}</div>
                </>
              )}
              
              {(user.role === 'mentor' || user.role === 'supervisor') && (
                <>
                  <div><strong>Department:</strong> {user.department || '❌ Missing'}</div>
                  <div><strong>Organization:</strong> {user.organization || '❌ Missing'}</div>
                  <div><strong>Expertise:</strong> {user.expertise || '❌ Missing'}</div>
                  <div><strong>Years Exp:</strong> {user.years_exp || '❌ Missing'}</div>
                </>
              )}
            </div>

            {missingFields.length > 0 && (
              <div className="mt-3">
                <h4 className="font-medium text-red-700 mb-1">Missing Fields:</h4>
                <ul className="text-sm text-red-600 list-disc list-inside">
                  {missingFields.map(field => (
                    <li key={field}>{field}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
