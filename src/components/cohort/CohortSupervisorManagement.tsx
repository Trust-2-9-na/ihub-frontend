import React, { useState } from 'react';
import { Cohort, User } from '../../types/cohort';
import SupervisorAssignmentModal from '../modals/cohort/SupervisorAssignmentModal';

import { Buttons } from '../buttons/index';
interface CohortSupervisorManagementProps {
  cohort: Cohort;
  onSupervisorAssignment: (supervisorIds: string[]) => Promise<boolean>;
}

export default function CohortSupervisorManagement({ 
  cohort, 
  onSupervisorAssignment 
}: CohortSupervisorManagementProps) {
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);

  const handleAssignSupervisors = async (supervisorIds: string[]) => {
    const success = await onSupervisorAssignment(supervisorIds);
    if (success) {
      setShowAssignmentModal(false);
    }
    return success;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Supervisor Management</h2>
            <p className="text-sm text-gray-600">Manage assigned supervisors for this cohort</p>
          </div>
        </div>
        <Buttons onClick={() => setShowAssignmentModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-md"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Assign Supervisors
        </Buttons>
      </div>

      {/* Current Supervisors */}
      <div className="space-y-4">
        {cohort.supervisors && cohort.supervisors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cohort.supervisors.map((supervisor) => (
              <div
                key={supervisor.id}
                className="flex items-center space-x-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200 hover:shadow-md transition-all duration-200"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                  {supervisor.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 truncate">
                    {supervisor.name}
                  </h3>
                  <p className="text-xs text-gray-600 truncate">
                    {supervisor.email}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                      {supervisor.specialization}
                    </span>
                    <span className="text-xs text-gray-500">
                      {supervisor.department}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Buttons variant="contained" color="add">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </Buttons>
                  <Buttons variant="contained" color="error">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </Buttons>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Supervisors Assigned</h3>
            <p className="text-sm text-gray-500 mb-4">
              This cohort doesn't have any supervisors assigned yet.
            </p>
            <Buttons onClick={() => setShowAssignmentModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Assign First Supervisor
            </Buttons>
          </div>
        )}
      </div>

      {/* Assignment Modal */}
      {showAssignmentModal && (
        <SupervisorAssignmentModal
          cohort={cohort}
          onClose={() => setShowAssignmentModal(false)}
          onAssign={handleAssignSupervisors}
        />
      )}
    </div>
  );
}
