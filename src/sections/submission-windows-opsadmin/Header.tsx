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
              variant="contained"
              color="primary"
              size="medium"
            >
              <RefreshCw className="w-5 h-5 mr-2" strokeWidth={2} />
              Refresh
            </Buttons>
            <Buttons 
              onClick={onCreateWindow}
              disabled={loading}
              variant="contained"
              color="primary"
              size="medium"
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
