import React from 'react';
import { Users, CheckCircle, UserPlus, Settings } from 'lucide-react';

interface CohortStats {
  totalCohorts: number;
  activeCohorts: number;
  totalMembers: number;
  maxCapacity: number;
}

interface StatisticsProps {
  stats: CohortStats;
}

export const Statistics: React.FC<StatisticsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Total Cohorts</p>
            <p className="text-2xl font-semibold text-gray-900">{stats.totalCohorts}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
            <CheckCircle className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Active Cohorts</p>
            <p className="text-2xl font-semibold text-gray-900">{stats.activeCohorts}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
            <UserPlus className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Total Members</p>
            <p className="text-2xl font-semibold text-gray-900">{stats.totalMembers}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-orange-500 rounded-md p-3">
            <Settings className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Max Capacity</p>
            <p className="text-2xl font-semibold text-gray-900">{stats.maxCapacity}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
