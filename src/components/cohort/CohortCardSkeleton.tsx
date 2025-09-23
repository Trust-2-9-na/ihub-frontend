import React from "react";

export default function CohortCardSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow p-6 animate-pulse flex flex-col justify-between">
      <div className="space-y-2">
        <div className="h-6 w-3/4 bg-gray-300 rounded"></div>
        <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
      </div>
      <div className="h-4 w-1/3 bg-gray-200 rounded mt-4"></div>
    </div>
  );
}
