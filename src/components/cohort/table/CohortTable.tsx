import React from 'react';

interface Cohort {
  id: string;
  name: string;
  description: string;
  status: string;
  currentMembers?: number;
  maxMembers?: number;
  startDate: string;
  endDate: string;
  department?: string;
}
import { Buttons } from '../../buttons';
import { 
  Eye, 
  Edit, 
  Trash2, 
  Calendar,
  Users,
  Settings,
  CheckCircle,
  Clock,
  XCircle
} from "lucide-react";

interface CohortTableProps {
  cohorts: Cohort[];
  loading?: boolean;
  onViewDetails: (cohort: Cohort) => void;
  onEdit?: (cohort: Cohort) => void;
  onDelete?: (cohortId: string) => void;
  onManageWindows?: (cohort: Cohort) => void;
  selectedCohorts?: string[];
  onSelectionChange?: (cohortId: string, selected: boolean) => void;
  onSelectAll?: (selected: boolean) => void;
  showSelection?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  showManageWindows?: boolean;
}

export function CohortTable({ 
  cohorts, 
  loading = false, 
  onViewDetails, 
  onEdit, 
  onDelete,
  onManageWindows,
  selectedCohorts = [],
  onSelectionChange,
  onSelectAll,
  showSelection = false,
  showEdit = true,
  showDelete = true,
  showManageWindows = true
}: CohortTableProps) {
  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { 
        color: 'bg-success/10 text-success border-success/20', 
        label: 'Active',
        icon: <CheckCircle size={14} className="text-success" />
      },
      inactive: { 
        color: 'bg-background-tertiary text-text-tertiary border-border-secondary', 
        label: 'Inactive',
        icon: <XCircle size={14} className="text-text-tertiary" />
      },
      upcoming: { 
        color: 'bg-info/10 text-info border-info/20', 
        label: 'Upcoming',
        icon: <Clock size={14} className="text-info" />
      },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.inactive;
    
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${config.color}`}>
        {config.icon}
        <span className="ml-1">{config.label}</span>
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="bg-background-primary rounded-lg border border-border-primary overflow-hidden">
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cohorts.length === 0) {
    return (
      <div className="text-center py-12 bg-background-primary rounded-lg border border-border-primary">
        <div className="w-16 h-16 mx-auto bg-background-tertiary rounded-full flex items-center justify-center mb-4">
          <Users size={32} className="text-text-tertiary" />
        </div>
        <h3 className="text-lg font-medium text-text-primary mb-2">No cohorts found</h3>
        <p className="text-text-secondary mb-6">
          Get started by creating your first cohort to organize and manage groups of students.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-background-primary rounded-lg border border-border-primary overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background-secondary">
            <tr>
              {showSelection && (
                <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={cohorts.length > 0 && selectedCohorts.length === cohorts.length}
                    onChange={(e) => onSelectAll?.(e.target.checked)}
                    className="rounded border-border-primary text-primary-500 focus:ring-primary-500"
                  />
                </th>
              )}
              <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">Members</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">Start Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">End Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-text-tertiary uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-background-primary divide-y divide-border-primary">
            {cohorts.map((cohort) => (
              <tr key={cohort.id} className="hover:bg-background-secondary transition-colors-fast">
                {showSelection && (
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedCohorts.includes(cohort.id)}
                      onChange={(e) => onSelectionChange?.(cohort.id, e.target.checked)}
                      className="rounded border-border-primary text-primary-500 focus:ring-primary-500"
                    />
                  </td>
                )}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
                      <span className="text-primary-600 font-bold text-sm">
                        {cohort.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-text-primary">{cohort.name}</div>
                      {cohort.department && (
                        <div className="text-xs text-text-tertiary">{cohort.department}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(cohort.status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    <Users size={16} className="text-text-tertiary" />
                    <span className="text-sm font-medium text-text-primary">
                      {cohort.currentMembers || 0}
                    </span>
                    {cohort.maxMembers && (
                      <>
                        <span className="text-text-tertiary">/</span>
                        <span className="text-sm text-text-secondary">{cohort.maxMembers}</span>
                      </>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary">
                  <div className="flex items-center space-x-2">
                    <Calendar size={14} className="text-text-tertiary" />
                    <span>{formatDate(cohort.startDate)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  <div className="flex items-center space-x-2">
                    <Calendar size={14} className="text-gray-400" />
                    <span>{formatDate(cohort.endDate)}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <Buttons
                      onClick={() => onViewDetails(cohort)}
                      className="text-blue-600 hover:text-blue-900 p-1"
                      title="Manage Cohort"
                    >
                      <Eye size={16} />
                    </Buttons>
                    {showEdit && onEdit && (
                      <Buttons
                        onClick={() => onEdit(cohort)}
                        className="text-green-600 hover:text-green-900 p-1"
                        title="Edit Cohort"
                      >
                        <Edit size={16} />
                      </Buttons>
                    )}
                    {showDelete && onDelete && (
                      <Buttons
                        onClick={() => onDelete(cohort.id)}
                        className="text-red-600 hover:text-red-900 p-1"
                        title="Delete Cohort"
                      >
                        <Trash2 size={16} />
                      </Buttons>
                    )}
                    {showManageWindows && onManageWindows && (
                      <Buttons
                        onClick={() => onManageWindows(cohort)}
                        className="text-purple-600 hover:text-purple-900 p-1"
                        title="Manage Windows"
                      >
                        <Settings size={16} />
                      </Buttons>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
