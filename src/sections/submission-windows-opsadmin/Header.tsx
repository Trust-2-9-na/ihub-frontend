import React from 'react';
import { UserCog, RefreshCw, Plus } from 'lucide-react';
import { Buttons } from '../../components/buttons/index';

interface HeaderProps {
  onRefresh: () => void;
  onCreateWindow: () => void;
  loading: boolean;
}

export default function Header({ onRefresh, onCreateWindow, loading }: HeaderProps) {
  return (
    <div className="bg-gradient-to-r from-white via-blue-50 to-indigo-50 rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="px-8 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
              <UserCog className="w-6 h-6 text-white" strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Submission Windows Management</h1>
              <p className="mt-0 text-base text-gray-600 font-medium">
                Manage submission windows, schedules, and deadlines for all cohorts
              </p>
            </div>
          </div>
          <div className="flex space-x-3">
            <Buttons 
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl shadow-lg bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-4 focus:ring-gray-200 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              <RefreshCw className="w-5 h-5 mr-2" strokeWidth={2} />
              Refresh
            </Buttons>
            <Buttons 
              onClick={onCreateWindow}
              disabled={loading}
              className="inline-flex items-center px-6 py-3 border-2 border-transparent text-white font-semibold rounded-xl shadow-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              <Plus className="w-5 h-5 mr-2" strokeWidth={2} />
              Create Window
            </Buttons>
          </div>
        </div>
      </div>
    </div>
  );
}
