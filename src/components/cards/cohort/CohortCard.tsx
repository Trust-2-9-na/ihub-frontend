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
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group overflow-hidden ${className}`}>
      {/* Card Header */}
      <div className="px-4 py-4 border-b border-gray-50">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-md ring-2 ring-white shrink-0">
              <span className="text-white font-bold text-sm">
                {name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold text-gray-900 truncate">{name}</h3>
              {department && (
                <p className="text-xs text-gray-500 mt-0.5 truncate">
                  {department}
                </p>
              )}
              {/* Member Count */}
              <div className="flex items-center gap-1.5 mt-1.5">
                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
                <p className="text-xs text-gray-600 font-medium">
                  {members} {maxMembers ? `of ${maxMembers}` : ''} member{members !== 1 ? 's' : ''}
                </p>
                {maxMembers && (
                  <span className="text-xs text-gray-400">
                    • {Math.round((members / maxMembers) * 100)}% full
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`badge ${statusConfig.color} text-xs px-2.5 py-1 flex items-center gap-1 font-medium`}>
              <span className="shrink-0">{statusConfig.icon}</span>
              <span className="whitespace-nowrap">{statusConfig.label}</span>
            </span>
            {(onEdit || onDelete) && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {onEdit && (
                  <Buttons
                    variant="text"
                    color="add"
                    size="small"
                    onClick={onEdit}
                    className="!p-1.5 !min-h-auto hover:bg-blue-50 rounded-lg"
                    title="Edit Cohort"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                    className="!p-1.5 !min-h-auto hover:bg-red-50 rounded-lg"
                    title="Delete Cohort"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
      <div className="px-4 py-4 space-y-3">
        {/* Description */}
        <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
          {description}
        </p>

        {/* Date Information */}
        <div className="flex items-stretch gap-2">
          {/* Start Date */}
          <div className="flex-1 py-2 px-3 rounded-lg border border-gray-100">
            <div className="flex gap-2.5">
              <div className="flex-shrink-0">
                <svg className="w-7 h-7 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <span className="text-xs font-medium text-gray-600 block -mb-1">Start</span>
                <span className="text-xs font-semibold text-gray-900">
                  {formatDate(startDate)}
                </span>
              </div>
            </div>
          </div>

          {/* End Date */}
          <div className="flex-1 py-2 px-3 rounded-lg border border-gray-100">
            <div className="flex gap-2.5">
              <div className="flex-shrink-0">
                <svg className="w-7 h-7 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <span className="text-xs font-medium text-gray-600 block -mb-1">End</span>
                <span className="text-xs font-semibold text-gray-900">
                  {formatDate(endDate)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer */}
      {onViewDetails && (
        <div className="px-4 py-3 border-t border-gray-50 bg-gray-50/50">
          <Buttons
            variant="contained"
            color="add"
            size="medium"
            onClick={onViewDetails}
            className="w-full"
          >
            <span>View Details</span>
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Buttons>
        </div>
      )}
    </div>
  );
}
