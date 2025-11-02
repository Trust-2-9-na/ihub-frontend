import React from 'react';
import { ClipboardList, Clock, CheckCircle, XCircle } from 'lucide-react';

interface Proposal {
  id: string;
  status: string;
}

interface StatisticsProps {
  proposals: Proposal[];
}

export default function Statistics({ proposals }: StatisticsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
            <ClipboardList className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Total Proposals</p>
            <p className="text-2xl font-semibold text-gray-900">{proposals.length}</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Pending Review</p>
            <p className="text-2xl font-semibold text-gray-900">
              {proposals.filter(p => p.status === 'pending').length}
            </p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
            <CheckCircle className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Approved</p>
            <p className="text-2xl font-semibold text-gray-900">
              {proposals.filter(p => p.status === 'approved').length}
            </p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0 bg-red-500 rounded-md p-3">
            <XCircle className="h-6 w-6 text-white" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Rejected</p>
            <p className="text-2xl font-semibold text-gray-900">
              {proposals.filter(p => p.status === 'rejected').length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
