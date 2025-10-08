import React from 'react';
import { Plus, RefreshCw, Calendar, FileText } from 'lucide-react';

import { Buttons } from '../../../components/buttons';
interface WindowManagementHeaderProps {
  onCreateWindow: () => void;
  onRefresh: () => void;
  loading?: boolean;
}

export default function WindowManagementHeader({ 
  onCreateWindow, 
  onRefresh, 
  loading = false 
}: WindowManagementHeaderProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="mb-4 sm:mb-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Submission Windows</h1>
              <p className="text-gray-600 mt-1">
                Manage proposal submission periods for students
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Buttons onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Buttons>
          
          <Buttons variant="contained" color="add"onClick={onCreateWindow}
            
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Window
          </Buttons>
        </div>
      </div>
    </div>
  );
}
