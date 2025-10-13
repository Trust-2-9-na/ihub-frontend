import React from 'react';
import { Users, RefreshCw, Plus, Eye, Edit, Trash2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Buttons } from '../../components/buttons';

interface Cohort {
  id: string;
  name: string;
  description: string;
  status: string;
  memberCount: number;
  maxMembers: number;
  startDate: string;
  endDate: string;
  department: string;
  supervisor: string;
  students: number;
  mentors: number;
  createdAt: string;
  updatedAt: string;
}

interface CohortsTableProps {
  cohorts: Cohort[];
  loading: boolean;
  onViewDetails: (cohort: Cohort) => void;
  onEditCohort: (cohort: Cohort) => void;
  onDeleteCohort: (cohortId: string) => void;
  onCreateCohort: () => void;
  hasActiveFilters: boolean;
}

export const CohortsTable: React.FC<CohortsTableProps> = ({
  cohorts,
  loading,
  onViewDetails,
  onEditCohort,
  onDeleteCohort,
  onCreateCohort,
  hasActiveFilters
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle size={16} />;
      case 'inactive': return <XCircle size={16} />;
      case 'draft': return <Clock size={16} />;
      case 'completed': return <CheckCircle size={16} />;
      default: return <Clock size={16} />;
    }
  };

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Cohorts</h3>
        <p className="text-sm text-gray-500 mt-1">Manage all cohorts and their settings</p>
      </div>

      {loading ? (
        <div className="p-8 text-center">
          <div className="inline-flex items-center">
            <RefreshCw className="animate-spin h-5 w-5 text-blue-600 mr-2" />
            <span className="text-gray-600">Loading cohorts...</span>
          </div>
        </div>
      ) : cohorts.length === 0 ? (
        <div className="p-8 text-center">
          <Users size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No cohorts found</h3>
          <p className="text-gray-500 mb-4">
            {hasActiveFilters
              ? 'Try adjusting your search criteria or filters'
              : 'Get started by creating your first cohort'
            }
          </p>
          {!hasActiveFilters && (
            <Buttons
              onClick={onCreateCohort}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              <Plus size={16} className="mr-2" />
              Create First Cohort
            </Buttons>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cohort</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supervisor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Members</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timeline</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {cohorts.map((cohort) => (
                <tr key={cohort.id} className="hover:bg-gray-50">
                  {/* Cohort */}
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{cohort.name}</div>
                      <div className="text-sm text-gray-500 max-w-xs truncate">{cohort.description}</div>
                    </div>
                  </td>

                  {/* Supervisor */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{cohort.supervisor}</div>
                  </td>

                  {/* Members */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {cohort.memberCount} / {cohort.maxMembers}
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${Math.min((cohort.memberCount / cohort.maxMembers) * 100, 100)}%`
                        }}
                      ></div>
                    </div>
                  </td>

                  {/* Timeline */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      <div>Start: {new Date(cohort.startDate).toLocaleDateString()}</div>
                      <div>End: {new Date(cohort.endDate).toLocaleDateString()}</div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(cohort.status)}`}>
                      {getStatusIcon(cohort.status)}
                      <span className="ml-1 capitalize">{cohort.status}</span>
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Buttons
                        onClick={() => onViewDetails(cohort)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye size={16} />
                      </Buttons>
                      <Buttons
                        onClick={() => onEditCohort(cohort)}
                        className="text-green-600 hover:text-green-900"
                      >
                        <Edit size={16} />
                      </Buttons>
                      <Buttons
                        onClick={() => onDeleteCohort(cohort.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 size={16} />
                      </Buttons>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
