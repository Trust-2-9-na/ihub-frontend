import React from "react";

interface CohortCardProps {
  name: string;
  members: number;
  description: string;
  startDate: string;
  endDate: string;
  onViewDetails?: () => void;
}

export default function CohortCard({ name, members, description, startDate, endDate, onViewDetails }: CohortCardProps) {
  return (
    <div className="rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col hover:shadow-md transition-all duration-200" style={{ backgroundColor: '#CDCAE8' }}>
      {/* Header with title and member count badge */}
      <div className="flex justify-between items-start mb-3">
        <h2 className="text-xl font-bold text-gray-900">{name}</h2>
        <span className="bg-blue-500 text-white text-sm font-medium px-3 py-1 rounded-full">
          {members} members
        </span>
      </div>

      {/* Description */}
      <p className="text-gray-600 text-sm mb-4">{description}</p>

      {/* Date entries */}
      <div className="space-y-3 mb-6">
        {/* Start Date */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <span className="text-gray-500 text-xs">Start Date</span>
            <p className="text-gray-900 font-medium text-sm">
              {new Date(startDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* End Date */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <span className="text-gray-500 text-xs">End Date</span>
            <p className="text-gray-900 font-medium text-sm">
              {new Date(endDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
      </div>

      {/* View Details Button */}
      <button
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
        onClick={onViewDetails}
      >
        <span>View Details</span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
