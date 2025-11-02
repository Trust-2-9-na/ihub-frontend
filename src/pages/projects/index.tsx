import React from "react";
import DashboardLayout from '../../layouts/DashboardLayout';
import RouteGuard from '../../guards/RouteGuard';

import { Buttons } from '../../components/buttons/index';
export default function ProjectsPage() {
  return (
    <RouteGuard allowedRoles={["student"]}>
      <DashboardLayout>
        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-blue-700">My Projects</h1>
            <p className="text-gray-600">Manage and track your innovation projects.</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
              <p className="text-gray-500 mb-4">Start your first innovation project to get started.</p>
              <Buttons variant="contained" color="add">
                Create New Project
              </Buttons>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </RouteGuard>
  );
}
