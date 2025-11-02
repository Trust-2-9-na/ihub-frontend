import React, { useState } from 'react';
import { SectionSkeleton, HeaderSkeleton, StatsSkeleton, TableSkeleton, CardsSkeleton, ContentSkeleton } from '../components';

export default function SectionSkeletonDemo() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Section Skeleton Components</h1>
          <p className="text-gray-600 mb-6">Demonstration of different skeleton loading states</p>
          <button
            onClick={() => setLoading(!loading)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {loading ? 'Show Content' : 'Show Skeletons'}
          </button>
        </div>

        {loading ? (
          <>
            {/* Header Skeleton */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800">Header Skeleton</h2>
              <HeaderSkeleton backgroundColor="bg-gradient-to-r from-blue-50 to-indigo-50" />
            </div>

            {/* Stats Skeleton */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800">Stats Skeleton</h2>
              <StatsSkeleton backgroundColor="bg-white" />
            </div>

            {/* Table Skeleton */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800">Table Skeleton</h2>
              <TableSkeleton rows={5} backgroundColor="bg-white" />
            </div>

            {/* Cards Skeleton */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800">Cards Skeleton</h2>
              <CardsSkeleton rows={6} columns={3} backgroundColor="bg-white" />
            </div>

            {/* Content Skeleton */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800">Content Skeleton</h2>
              <ContentSkeleton rows={4} backgroundColor="bg-white" />
            </div>

            {/* Custom Skeleton */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800">Custom Skeleton</h2>
              <SectionSkeleton 
                variant="default" 
                backgroundColor="bg-gradient-to-br from-purple-50 to-pink-50" 
                rows={3}
                showHeader={true}
                showFooter={true}
              />
            </div>
          </>
        ) : (
          <div className="space-y-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Sample Content</h2>
              <p className="text-gray-600 mb-4">
                This is what the actual content would look like when loaded. The skeleton components 
                provide a smooth loading experience by showing placeholder content that matches the 
                structure of the real content.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-900">Feature 1</h3>
                  <p className="text-blue-700">Description of feature 1</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4">
                  <h3 className="font-semibold text-green-900">Feature 2</h3>
                  <p className="text-green-700">Description of feature 2</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <h3 className="font-semibold text-purple-900">Feature 3</h3>
                  <p className="text-purple-700">Description of feature 3</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
