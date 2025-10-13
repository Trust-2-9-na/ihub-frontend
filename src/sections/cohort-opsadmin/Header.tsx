import React from 'react';
import { Buttons } from '../../components/buttons';

interface HeaderProps {
  onRefresh: () => void;
  onCreateCohort: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onRefresh, onCreateCohort }) => {
  return (
    <div className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="px-8 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
      <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Cohort Management</h1>
              <p className="mt-0 text-base text-gray-600 font-medium">
              Manage cohorts, view statistics, and oversee cohort activities
            </p>
          </div>
        </div>
          <div className="flex space-x-3">
        <Buttons
          onClick={onRefresh}
              className="inline-flex items-center px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl shadow-lg bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-4 focus:ring-gray-200 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-xl"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
          Refresh
        </Buttons>
        <Buttons
          onClick={onCreateCohort}
              className="inline-flex items-center px-6 py-3 border-2 border-transparent text-white font-semibold rounded-xl shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-xl"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
          Create Cohort
        </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
};
