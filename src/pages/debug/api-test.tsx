import React from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import AuthBypassTest from '../../components/debug/AuthBypassTest';

export default function ApiTestPage() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">API Test Page</h1>
          <p className="mt-2 text-gray-600">
            Test the admin API endpoints and debug authentication issues.
          </p>
        </div>
        
        <AuthBypassTest />
        
        <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="text-lg font-semibold text-red-800 mb-2">🚨 403 Forbidden Error Solution</h3>
          <div className="text-red-700 space-y-2">
            <p><strong>You're getting 403 because you're not authenticated.</strong></p>
            <div className="bg-red-100 p-3 rounded mt-2">
              <p className="font-medium">Quick Fix:</p>
              <ol className="list-decimal list-inside mt-1 space-y-1">
                <li>Open a new tab and go to: <code className="bg-red-200 px-1 rounded">http://localhost:3000/auth/login</code></li>
                <li>Log in with an admin user account</li>
                <li>Come back to this page and refresh</li>
                <li>Click "Test All Endpoints" - they should now work</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
