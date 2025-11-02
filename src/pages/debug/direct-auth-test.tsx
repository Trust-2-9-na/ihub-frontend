import React from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import SimpleAuthTest from '../../components/323/SimpleAuthTest';

export default function DirectAuthTestPage() {
  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Direct Authentication Test</h1>
          <p className="mt-2 text-gray-600">
            Test the authentication flow directly with the backend API.
          </p>
        </div>
        
        <SimpleAuthTest />
        
        <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="text-lg font-semibold text-red-800 mb-2">🚨 Current Issue: 403 Forbidden</h3>
          <div className="text-red-700 space-y-2">
            <p><strong>You're still getting 403 because you're not authenticated.</strong></p>
            <div className="bg-red-100 p-3 rounded mt-2">
              <p className="font-medium">Try these steps:</p>
              <ol className="list-decimal list-inside mt-1 space-y-1">
                <li><strong>Use the test above</strong> - Enter admin credentials and click "Test Login & API"</li>
                <li><strong>If login fails:</strong> Check if your backend is running on port 9000</li>
                <li><strong>If login works but APIs fail:</strong> The token might not have admin privileges</li>
                <li><strong>Check backend logs:</strong> Look for authentication errors in your backend console</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
