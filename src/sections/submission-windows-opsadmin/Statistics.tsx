import React from 'react';
import { Calendar, CheckCircle, Users, BarChart2 } from 'lucide-react';

interface Stats {
  total: number;
  active: number;
  totalSubmissions: number;
  maxCapacity: number;
}

interface StatisticsProps {
  stats: Stats;
}

export default function Statistics({ stats }: StatisticsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
            <Calendar size={20} className="text-blue-600" />
          </div>
          <div className="ml-4">
            <dt className="text-sm font-medium text-gray-500">Total Windows</dt>
            <dd className="text-lg font-bold text-gray-900">{stats.total}</dd>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
            <CheckCircle size={20} className="text-green-600" />
          </div>
          <div className="ml-4">
            <dt className="text-sm font-medium text-gray-500">Active Windows</dt>
            <dd className="text-lg font-bold text-gray-900">{stats.active}</dd>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
            <Users size={20} className="text-purple-600" />
          </div>
          <div className="ml-4">
            <dt className="text-sm font-medium text-gray-500">Total Submissions</dt>
            <dd className="text-lg font-bold text-gray-900">{stats.totalSubmissions}</dd>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-orange-100 rounded-md p-3">
            <BarChart2 size={20} className="text-orange-600" />
          </div>
          <div className="ml-4">
            <dt className="text-sm font-medium text-gray-500">Max Capacity</dt>
            <dd className="text-lg font-bold text-gray-900">{stats.maxCapacity}</dd>
          </div>
        </div>
      </div>
    </div>
  );
}
