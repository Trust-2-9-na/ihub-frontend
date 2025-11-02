import React from 'react';

import { Buttons } from '../../../components/buttons/index';
interface MentorManagementHeaderProps {
  onAssignNew: () => void;
  onRefresh: () => void;
  loading: boolean;
}

export default function MentorManagementHeader({ 
  onAssignNew, 
  onRefresh, 
  loading 
}: MentorManagementHeaderProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="mb-4 sm:mb-0">
          <h1 className="text-2xl font-bold text-gray-900">Mentor Management</h1>
          <p className="text-gray-600 mt-1">
            Manage mentor assignments, track performance, and oversee student mentoring
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Buttons onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg 
              className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
              />
            </svg>
            {loading ? 'Refreshing...' : 'Refresh'}
          </Buttons>
          
          <Buttons variant="contained" color="add" onClick={onAssignNew}
            
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 6v6m0 0v6m0-6h6m-6 0H6" 
              />
            </svg>
            Assign Students
          </Buttons>
        </div>
      </div>
    </div>
  );
}
