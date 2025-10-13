import React from "react";
import { Buttons } from '../../buttons/index';

interface CohortCardProps {
  name: string;
  members: number;
  maxMembers?: number;
  description: string;
  startDate: string;
  endDate: string;
  status?: 'active' | 'inactive' | 'upcoming' | 'completed';
  department?: string;
  onViewDetails?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
}

export default function CohortCard({ 
  name, 
  members, 
  maxMembers,
  description, 
  startDate, 
  endDate, 
  status = 'active',
  department,
  onViewDetails,
  onEdit,
  onDelete,
  className = ''
}: CohortCardProps) {
  const getStatusConfig = (status: string) => {
    const statusMap = {
      active: { 
        color: 'badge-success', 
        label: 'Active',
        icon: (
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        )
      },
      inactive: { 
        color: 'badge-neutral', 
        label: 'Inactive',
        icon: (
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        )
      },
      upcoming: { 
        color: 'badge-info', 
        label: 'Upcoming',
        icon: (
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        )
      },
      completed: { 
        color: 'badge-success', 
        label: 'Completed',
        icon: (
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        )
      }
    };
    return statusMap[status as keyof typeof statusMap] || statusMap.active;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDaysRemaining = (endDate: string) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = getDaysRemaining(endDate);
  const statusConfig = getStatusConfig(status);

  return (
    <div className={`bg-white rounded-xl shadow-md border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group overflow-hidden ${className}`}>
      {/* Card Header */}
      <div className="px-3 py-3 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-xs">
                {name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="text-card-title">{name}</h3>
              {department && (
                <p className="text-helper bg-gray-100 px-1.5 py-0.5 rounded-full inline-block mt-0.5">
                  {department}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className={`badge ${statusConfig.color} text-button-small px-2 py-1`}>
              {statusConfig.icon}
              {statusConfig.label}
            </span>
            {(onEdit || onDelete) && (
              <div className="flex items-center space-x-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {onEdit && (
                  <Buttons
                    variant="text"
                    color="add"
                    size="small"
                    onClick={onEdit}
                    className="!p-1 !min-h-auto"
                    title="Edit Cohort"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </Buttons>
                )}
                {onDelete && (
                  <Buttons
                    variant="text"
                    color="error"
                    size="small"
                    onClick={onDelete}
                    className="!p-1 !min-h-auto"
                    title="Delete Cohort"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </Buttons>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="px-3 py-3">
        {/* Description */}
        <p className="text-body mb-3 line-clamp-2">
          {description}
        </p>

        {/* Member Count */}
        <div className="flex items-center justify-between mb-3 p-2 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
          <div className="flex items-center space-x-1.5">
            <div className="w-5 h-5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
            <div>
              <p className="text-label">
                {members} {maxMembers ? `of ${maxMembers}` : ''} members
              </p>
            </div>
          </div>
          {maxMembers && (
            <div className="text-right">
              <div className="text-small font-semibold text-gray-900">
                {Math.round((members / maxMembers) * 100)}%
              </div>
              <div className="w-10 bg-gray-200 rounded-full h-1 mt-0.5">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 h-1 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((members / maxMembers) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* Date Information */}
        <div className="grid grid-cols-2 gap-1.5 mb-3">
          {/* Start Date */}
          <div className="flex items-center space-x-1.5 p-1.5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
            <div className="w-5 h-5 bg-gradient-to-r from-green-500 to-emerald-500 rounded flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="text-helper">Start</p>
              <p className="text-small font-semibold text-gray-900">
                {formatDate(startDate)}
              </p>
            </div>
          </div>

          {/* End Date */}
          <div className="flex items-center space-x-1.5 p-1.5 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-100">
            <div className="w-5 h-5 bg-gradient-to-r from-orange-500 to-red-500 rounded flex items-center justify-center">
              <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="text-helper">End</p>
              <p className="text-small font-semibold text-gray-900">
                {formatDate(endDate)}
              </p>
            </div>
          </div>
        </div>

        {/* Days Remaining */}
        {daysRemaining > 0 && (
          <div className="mb-3 p-1.5 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg border border-amber-100">
            <div className="flex items-center space-x-1.5">
              <svg className="w-2.5 h-2.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-small font-medium text-amber-800">
                {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} remaining
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Card Footer */}
      {onViewDetails && (
        <div className="px-3 py-2 border-t border-gray-100 bg-gray-50">
          <Buttons
            variant="contained"
            color="add"
            size="small"
            onClick={onViewDetails}
            className="w-full"
          >
            <span>View Details</span>
            <svg className="w-2.5 h-2.5 ml-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Buttons>
        </div>
      )}
    </div>
  );
}
