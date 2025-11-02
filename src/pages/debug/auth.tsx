import React from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import AuthStatusChecker from '../../components/323/AuthStatusChecker';

export default function AuthDebugPage() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Authentication Debug</h1>
          <p className="mt-2 text-gray-600">
            Use this page to debug authentication issues with the admin API endpoints.
          </p>
        </div>
        
        <AuthStatusChecker />
        
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">Quick Fix for 403 Error:</h3>
          <ol className="list-decimal list-inside text-yellow-700 space-y-1">
            <li><strong>Not logged in?</strong> Go to <code className="bg-yellow-100 px-1 rounded">http://localhost:3000/auth/login</code></li>
            <li><strong>Wrong user role?</strong> Make sure you're logged in as an admin user</li>
            <li><strong>Session expired?</strong> Log out and log back in</li>
            <li><strong>Still having issues?</strong> Check the browser console for detailed error logs</li>
          </ol>
        </div>
      </div>
    </DashboardLayout>
  );
}
