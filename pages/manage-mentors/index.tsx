import React from "react";
import DashboardLayout from "../../src/layouts/DashboardLayout";
import RouteGuard from "../../src/guards/RouteGuard";

export default function ManageMentorsPage() {
  return (
    <RouteGuard allowedRoles={["supervisor"]}>
      <DashboardLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-blue-700">Manage Mentors</h1>
          <p className="text-gray-600">Oversee mentor assignments and performance.</p>
        </div>
        
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Mentor Assignments</h2>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
                Add New Mentor
              </button>
            </div>
          </div>
          
          <div className="p-6">
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No mentors assigned</h3>
              <p className="text-gray-500 mb-4">Start by adding mentors to your supervision team.</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </RouteGuard>
  );
}
