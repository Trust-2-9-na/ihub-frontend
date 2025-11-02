import React from "react";

interface CohortCardSkeletonProps {
  className?: string;
}

export default function CohortCardSkeleton({ className = '' }: CohortCardSkeletonProps) {
  return (
    <div className={`bg-white rounded-xl shadow-md border border-gray-200 animate-pulse overflow-hidden ${className}`}>
      {/* Card Header Skeleton */}
      <div className="px-3 py-3 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
            <div className="space-y-1">
              <div className="h-4 w-20 bg-gray-200 rounded"></div>
              <div className="h-3 w-14 bg-gray-100 rounded-full"></div>
            </div>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="h-5 w-12 bg-gray-200 rounded-full"></div>
            <div className="flex space-x-0.5">
              <div className="w-4 h-4 bg-gray-200 rounded"></div>
              <div className="w-4 h-4 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Card Body Skeleton */}
      <div className="px-3 py-3">
        {/* Description Skeleton */}
        <div className="space-y-1.5 mb-3">
          <div className="h-3 w-full bg-gray-200 rounded"></div>
          <div className="h-3 w-3/4 bg-gray-200 rounded"></div>
        </div>

        {/* Member Count Skeleton */}
        <div className="flex items-center justify-between mb-3 p-2 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-1.5">
            <div className="w-5 h-5 bg-gray-200 rounded"></div>
            <div className="space-y-1">
              <div className="h-3 w-16 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="text-right space-y-1">
            <div className="h-3 w-5 bg-gray-200 rounded"></div>
            <div className="w-10 bg-gray-200 rounded-full h-1"></div>
          </div>
        </div>

        {/* Date Information Skeleton */}
        <div className="grid grid-cols-2 gap-1.5 mb-3">
          {/* Start Date Skeleton */}
          <div className="flex items-center space-x-1.5 p-1.5 bg-gray-50 rounded-lg">
            <div className="w-5 h-5 bg-gray-200 rounded"></div>
            <div className="space-y-1">
              <div className="h-3 w-10 bg-gray-100 rounded"></div>
              <div className="h-3 w-12 bg-gray-200 rounded"></div>
            </div>
          </div>

          {/* End Date Skeleton */}
          <div className="flex items-center space-x-1.5 p-1.5 bg-gray-50 rounded-lg">
            <div className="w-5 h-5 bg-gray-200 rounded"></div>
            <div className="space-y-1">
              <div className="h-3 w-10 bg-gray-100 rounded"></div>
              <div className="h-3 w-12 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>

        {/* Days Remaining Skeleton */}
        <div className="mb-3 p-1.5 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-1.5">
            <div className="w-2.5 h-2.5 bg-gray-200 rounded"></div>
            <div className="h-3 w-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>

      {/* Card Footer Skeleton */}
      <div className="px-3 py-2 border-t border-gray-100 bg-gray-50">
        <div className="h-7 w-full bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  );
}
