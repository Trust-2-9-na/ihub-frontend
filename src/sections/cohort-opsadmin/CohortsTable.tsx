import React, { useState } from 'react';
import { Users, RefreshCw, Plus, Eye, Edit, Trash2, CheckCircle, XCircle, Clock, Settings } from 'lucide-react';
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
  onDeleteCohort: (cohortIds: string | string[]) => void;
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
  const [selectedCohorts, setSelectedCohorts] = useState<string[]>([]);

  const handleSelectCohort = (cohortId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedCohorts(prev => [...prev, cohortId]);
    } else {
      setSelectedCohorts(prev => prev.filter(id => id !== cohortId));
    }
  };

  const handleSelectAll = (isSelected: boolean) => {
    if (isSelected) {
      setSelectedCohorts(cohorts.map(cohort => cohort.id));
    } else {
      setSelectedCohorts([]);
    }
  };

  const handleBulkDelete = () => {
    if (selectedCohorts.length === 0) return;
    
    const message = selectedCohorts.length === 1 
      ? `Are you sure you want to delete this cohort?`
      : `Are you sure you want to delete ${selectedCohorts.length} cohorts?`;
    
    if (window.confirm(message)) {
      onDeleteCohort(selectedCohorts);
      setSelectedCohorts([]);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      case 'inactive': return 'bg-red-100 text-red-800 border border-red-200';
      case 'draft': return 'bg-amber-100 text-amber-800 border border-amber-200';
      case 'completed': return 'bg-blue-100 text-blue-800 border border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle size={14} className="text-emerald-600" />;
      case 'inactive': return <XCircle size={14} className="text-red-600" />;
      case 'draft': return <Clock size={14} className="text-amber-600" />;
      case 'completed': return <CheckCircle size={14} className="text-blue-600" />;
      default: return <Clock size={14} className="text-gray-600" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
        <h3 className="text-xl font-bold text-gray-900 flex items-center">
          <Users className="mr-3 text-blue-600" size={24} />
          Cohorts Management
        </h3>
        <p className="text-sm text-gray-600 mt-1">Manage all cohorts and their settings across departments</p>
        
        {/* Bulk Actions */}
        {selectedCohorts.length > 0 && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-blue-600">{selectedCohorts.length}</span>
                </div>
                <span className="text-sm font-medium text-blue-900">
                  {selectedCohorts.length === 1 ? '1 cohort selected' : `${selectedCohorts.length} cohorts selected`}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Buttons
                  onClick={() => setSelectedCohorts([])}
                  className="px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-100 rounded"
                >
                  Clear Selection
                </Buttons>
                <Buttons
                  onClick={handleBulkDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                >
                  <Trash2 size={16} className="mr-1" />
                  Delete Selected
                </Buttons>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-8">
        {loading ? (
          <div className="text-center py-16">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-100 border-t-blue-600 mx-auto mb-6"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <RefreshCw className="text-blue-600" size={24} />
              </div>
            </div>
            <p className="text-gray-600 font-medium">Loading cohorts...</p>
            <p className="text-sm text-gray-500 mt-1">Please wait while we fetch the latest data</p>
          </div>
        ) : cohorts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="text-gray-400" size={32} />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">No cohorts found</h4>
            <p className="text-gray-500 max-w-md mx-auto mb-6">
              {hasActiveFilters
                ? 'No cohorts match your current criteria. Try adjusting your filters or search terms.'
                : 'Get started by creating your first cohort to organize students and manage their progress.'
              }
            </p>
            {!hasActiveFilters && (
              <Buttons
                onClick={onCreateCohort}
                className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200"
              >
                <Plus size={18} className="mr-2" />
                Create First Cohort
              </Buttons>
            )}
          </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-slate-50 via-blue-50 to-slate-50 border-b-2 border-blue-100">
                <tr>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        className="form-checkbox h-5 w-5 text-blue-600 rounded border-gray-400 focus:ring-blue-500 focus:ring-2 transition duration-200 ease-in-out"
                        checked={selectedCohorts.length === cohorts.length && cohorts.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                      />
                      <span className="ml-2 text-xs font-semibold text-slate-600 uppercase tracking-wider">Select</span>
                    </div>
                  </th>
                  <th className="px-6 py-5 text-left">
                    <div className="flex items-center space-x-2">
                      <Users className="text-blue-600" size={16} />
                      <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Cohort</span>
                    </div>
                  </th>
                <th className="px-6 py-5 text-left">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Supervisor</span>
                  </div>
                </th>
                <th className="px-6 py-5 text-left">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-sm"></div>
                    <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Members</span>
                  </div>
                </th>
                <th className="px-6 py-5 text-left">
                  <div className="flex items-center space-x-2">
                    <Clock className="text-blue-600" size={16} />
                    <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Timeline</span>
                  </div>
                </th>
                <th className="px-6 py-5 text-left">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="text-blue-600" size={16} />
                    <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Status</span>
                  </div>
                </th>
                <th className="px-6 py-5 text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Actions</span>
                    <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
                {cohorts.map((cohort, index) => (
                  <tr 
                    key={cohort.id} 
                    className={`hover:bg-gray-50 transition-colors duration-200 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                    }`}
                  >
                    {/* Selection Checkbox */}
                    <td className="px-6 py-5 whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="form-checkbox h-5 w-5 text-blue-600 rounded border-gray-400 focus:ring-blue-500 focus:ring-2 transition duration-200 ease-in-out"
                        checked={selectedCohorts.includes(cohort.id)}
                        onChange={(e) => handleSelectCohort(cohort.id, e.target.checked)}
                      />
                    </td>
                    {/* Cohort */}
                    <td className="px-6 py-5">
                    <div className="flex flex-col">
                      <div className="text-sm font-semibold text-gray-900 mb-1">{cohort.name}</div>
                      <div className="text-sm text-gray-500 line-clamp-2 max-w-xs">{cohort.description}</div>
                    </div>
                  </td>

                  {/* Supervisor */}
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      <span className="text-sm font-medium text-gray-900">{cohort.supervisor}</span>
                    </div>
                  </td>

                  {/* Members */}
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <div className="text-sm font-semibold text-gray-900 min-w-0">
                        {cohort.memberCount} / {cohort.maxMembers}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out"
                            style={{
                              width: `${Math.min((cohort.memberCount / cohort.maxMembers) * 100, 100)}%`
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Timeline */}
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="text-sm text-gray-900 font-medium">
                      <div>Start: {new Date(cohort.startDate).toLocaleDateString()}</div>
                      <div className="text-xs text-gray-500">End: {new Date(cohort.endDate).toLocaleDateString()}</div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-5 whitespace-nowrap">
                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusColor(cohort.status)}`}>
                      {getStatusIcon(cohort.status)}
                      <span className="ml-1.5 capitalize font-medium">{cohort.status}</span>
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-5 whitespace-nowrap text-right">
                    <div className="flex justify-end space-x-1">
                      <Buttons
                        onClick={() => {            
                          window.location.href = `/dashboard/admin/operations/cohorts/${cohort.id}`;
                        }}
                        className="p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-all duration-200 group"
                        title="Manage Cohort"
                      >
                        <Settings size={18} className="group-hover:scale-110 transition-transform duration-200" />
                      </Buttons>
                      <Buttons
                        onClick={() => onViewDetails(cohort)}
                        className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all duration-200 group"
                        title="View Details"
                      >
                        <Eye size={18} className="group-hover:scale-110 transition-transform duration-200" />
                      </Buttons>
                      <Buttons
                        onClick={() => onEditCohort(cohort)}
                        className="p-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-all duration-200 group"
                        title="Edit Cohort"
                      >
                        <Edit size={18} className="group-hover:scale-110 transition-transform duration-200" />
                      </Buttons>
                      <Buttons
                        onClick={() => onDeleteCohort(cohort.id)}
                        className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all duration-200 group"
                        title="Delete Cohort"
                      >
                        <Trash2 size={18} className="group-hover:scale-110 transition-transform duration-200" />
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
    </div>
  );
};
