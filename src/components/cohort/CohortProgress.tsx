import React from 'react';
import { TrendingUp, Calendar, CheckCircle, Clock, AlertCircle, BarChart3, RefreshCw, Edit } from 'lucide-react';
import { ProgressEntity } from '../../lib/api/progress-entity-item';
import { Buttons } from '../buttons';

interface CohortProgressProps {
  cohort: any;
  milestones: any[];
  loading: boolean;
  progressEntities?: ProgressEntity[];
  entitiesLoading?: boolean;
  onRefreshEntities?: () => void;
  onUpdateEntity?: (entity: ProgressEntity) => void;
}

export default function CohortProgress({
  cohort,
  milestones,
  loading,
  progressEntities = [],
  entitiesLoading = false,
  onRefreshEntities,
  onUpdateEntity
}: CohortProgressProps) {
  const calculateOverallProgress = () => {
    if (!milestones || milestones.length === 0) return 0;
    const completedMilestones = milestones.filter(m => m.completed).length;
    return Math.round((completedMilestones / milestones.length) * 100);
  };

  const getMilestoneStatus = (milestone: any) => {
    const now = new Date();
    const dueDate = new Date(milestone.dueDate);

    if (milestone.completed) {
      return { status: 'completed', color: 'green', icon: CheckCircle };
    } else if (now > dueDate) {
      return { status: 'overdue', color: 'red', icon: AlertCircle };
    } else {
      return { status: 'pending', color: 'yellow', icon: Clock };
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getProgressTypeColor = (progressType: string) => {
    switch (progressType?.toLowerCase()) {
      case 'semester': return 'bg-blue-100 text-blue-800';
      case 'quarter': return 'bg-purple-100 text-purple-800';
      case 'weekly': return 'bg-green-100 text-green-800';
      case 'milestone': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'archived': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const overallProgress = calculateOverallProgress();

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-purple-100">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <TrendingUp size={20} className="mr-2 text-purple-600" />
            Overall Progress
          </h3>
          <p className="text-sm text-gray-600 mt-1">Track the cohort's progress through milestones</p>
        </div>

        <div className="p-6">
          <div className="text-center mb-6">
            <div className="relative inline-flex items-center justify-center w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  className="text-gray-200"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 50}`}
                  strokeDashoffset={`${2 * Math.PI * 50 * (1 - overallProgress / 100)}`}
                  className="text-purple-600 transition-all duration-1000 ease-out"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-gray-900">{overallProgress}%</span>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-2">Overall Completion</p>
          </div>

          {/* Progress Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">Completed</p>
                  <p className="text-2xl font-bold text-green-900">
                    {milestones.filter(m => m.completed).length}
                  </p>
                </div>
                <CheckCircle className="text-green-500" size={24} />
              </div>
            </div>

            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-600">Pending</p>
                  <p className="text-2xl font-bold text-yellow-900">
                    {milestones.filter(m => !m.completed).length}
                  </p>
                </div>
                <Clock className="text-yellow-500" size={24} />
              </div>
            </div>

            <div className="bg-red-50 rounded-lg p-4 border border-red-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600">Overdue</p>
                  <p className="text-2xl font-bold text-red-900">
                    {milestones.filter(m => !m.completed && new Date(m.dueDate) < new Date()).length}
                  </p>
                </div>
                <AlertCircle className="text-red-500" size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Calendar size={20} className="mr-2 text-blue-600" />
            Milestones
          </h3>
          <p className="text-sm text-gray-600 mt-1">Track individual milestone progress</p>
        </div>

        <div className="p-6">
          {milestones.length === 0 ? (
            <div className="text-center py-8">
              <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No Milestones</h4>
              <p className="text-gray-500">This cohort doesn't have any milestones defined yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {milestones.map((milestone, index) => {
                const milestoneStatus = getMilestoneStatus(milestone);
                const StatusIcon = milestoneStatus.icon;

                return (
                  <div
                    key={milestone.id}
                    className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 ${milestoneStatus.status === 'completed'
                        ? 'bg-green-50 border-green-200'
                        : milestoneStatus.status === 'overdue'
                          ? 'bg-red-50 border-red-200'
                          : 'bg-yellow-50 border-yellow-200'
                      }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${milestoneStatus.status === 'completed'
                          ? 'bg-green-100'
                          : milestoneStatus.status === 'overdue'
                            ? 'bg-red-100'
                            : 'bg-yellow-100'
                        }`}>
                        <StatusIcon
                          size={24}
                          className={`${milestoneStatus.status === 'completed'
                              ? 'text-green-600'
                              : milestoneStatus.status === 'overdue'
                                ? 'text-red-600'
                                : 'text-yellow-600'
                            }`}
                        />
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{milestone.name}</h4>
                        <p className="text-sm text-gray-600">Due: {formatDate(milestone.dueDate)}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${milestoneStatus.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : milestoneStatus.status === 'overdue'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                            {milestoneStatus.status === 'completed' ? 'Completed' :
                              milestoneStatus.status === 'overdue' ? 'Overdue' : 'Pending'}
                          </span>
                          <span className="text-xs text-gray-500">
                            Milestone {index + 1} of {milestones.length}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-sm font-semibold ${milestoneStatus.status === 'completed'
                          ? 'text-green-600'
                          : milestoneStatus.status === 'overdue'
                            ? 'text-red-600'
                            : 'text-yellow-600'
                        }`}>
                        {milestoneStatus.status === 'completed' ? '✓ Completed' :
                          milestoneStatus.status === 'overdue' ? '⚠ Overdue' : '⏳ Pending'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {milestoneStatus.status === 'completed' ? 'On time' :
                          milestoneStatus.status === 'overdue' ?
                            `${Math.ceil((new Date().getTime() - new Date(milestone.dueDate).getTime()) / (1000 * 60 * 60 * 24))} days late` :
                            `${Math.ceil((new Date(milestone.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days remaining`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Progress Timeline */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-indigo-100">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <BarChart3 size={20} className="mr-2 text-indigo-600" />
            Progress Timeline
          </h3>
          <p className="text-sm text-gray-600 mt-1">Visual representation of cohort progress over time</p>
        </div>

        <div className="p-6">
          <div className="relative">
            {/* Timeline */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>

            {milestones.map((milestone, index) => {
              const milestoneStatus = getMilestoneStatus(milestone);
              const StatusIcon = milestoneStatus.icon;

              return (
                <div key={milestone.id} className="relative flex items-center mb-8 last:mb-0">
                  <div className={`absolute left-6 w-4 h-4 rounded-full border-2 ${milestoneStatus.status === 'completed'
                      ? 'bg-green-500 border-green-500'
                      : milestoneStatus.status === 'overdue'
                        ? 'bg-red-500 border-red-500'
                        : 'bg-yellow-500 border-yellow-500'
                    }`}>
                    <StatusIcon
                      size={12}
                      className={`absolute -top-1 -left-1 ${milestoneStatus.status === 'completed'
                          ? 'text-white'
                          : milestoneStatus.status === 'overdue'
                            ? 'text-white'
                            : 'text-white'
                        }`}
                    />
                  </div>

                  <div className="ml-12 flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{milestone.name}</h4>
                        <p className="text-sm text-gray-600">Due: {formatDate(milestone.dueDate)}</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${milestoneStatus.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : milestoneStatus.status === 'overdue'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                          {milestoneStatus.status === 'completed' ? 'Completed' :
                            milestoneStatus.status === 'overdue' ? 'Overdue' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Progress Entities */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-teal-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <BarChart3 size={20} className="mr-2 text-teal-600" />
                Progress Entities
              </h3>
              <p className="text-sm text-gray-600 mt-1">Manage progress tracking entities for this cohort</p>
            </div>
            {onRefreshEntities && (
              <Buttons
                onClick={onRefreshEntities}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-all"
                disabled={entitiesLoading}
              >
                <RefreshCw size={18} className={entitiesLoading ? 'animate-spin' : ''} />
              </Buttons>
            )}
          </div>
        </div>

        <div className="p-6">
          {entitiesLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-teal-100 border-t-teal-600"></div>
              <span className="ml-3 text-gray-600">Loading progress entities...</span>
            </div>
          ) : progressEntities.length === 0 ? (
            <div className="text-center py-8">
              <BarChart3 size={48} className="mx-auto text-gray-400 mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">No Progress Entities</h4>
              <p className="text-gray-500">This cohort doesn't have any progress entities yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Entity Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Progress Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Task Progress
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Dates
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {progressEntities.map((entity) => (
                    <tr key={entity.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{entity.entity_name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getProgressTypeColor(entity.progress_type)}`}>
                          {entity.progress_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(entity.status)}`}>
                          {entity.status}
                        </span>
                        {entity.is_archived && (
                          <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                            Archived
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {entity.performance !== null ? `${entity.performance}%` : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div>Start: {formatDate(entity.start_date)}</div>
                          <div className="text-xs text-gray-500">End: {formatDate(entity.end_date)}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {onUpdateEntity && (
                          <Buttons
                            onClick={() => onUpdateEntity(entity)}
                            variant="outlined"
                            color="primary"
                            size="small"
                            className="flex items-center space-x-1"
                          >
                            <Edit size={14} />
                            <span>Update</span>
                          </Buttons>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
