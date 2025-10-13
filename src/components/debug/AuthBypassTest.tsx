/**
 * Temporary Authentication Bypass for Testing
 * This will help you test the API integration while we resolve the auth issue
 */

import React, { useState } from 'react';

export default function AuthBypassTest() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const testEndpoint = async (endpoint: string, name: string) => {
    setIsLoading(true);
    
    try {
      console.log(`🧪 Testing ${name}: ${endpoint}`);
      
      // Test without authentication first
      const response = await fetch(`http://localhost:9000${endpoint}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      const result = {
        endpoint: name,
        url: endpoint,
        status: response.status,
        success: response.ok,
        data: data,
        timestamp: new Date().toISOString()
      };
      
      setTestResults(prev => [...prev, result]);
      console.log(`✅ ${name} result:`, result);
      
    } catch (error) {
      const result = {
        endpoint: name,
        url: endpoint,
        status: 'ERROR',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      };
      
      setTestResults(prev => [...prev, result]);
      console.error(`❌ ${name} error:`, error);
    } finally {
      setIsLoading(false);
    }
  };

  const testAllEndpoints = async () => {
    setTestResults([]);
    
    const endpoints = [
      { url: '/api/admin/users', name: 'All Users' },
      { url: '/api/admin/students', name: 'Students' },
      { url: '/api/admin/supervisors', name: 'Supervisors' },
      { url: '/api/admin/mentors', name: 'Mentors' }
    ];

    for (const endpoint of endpoints) {
      await testEndpoint(endpoint.url, endpoint.name);
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">API Endpoint Tester</h2>
        <div className="space-x-2">
          <button
            onClick={testAllEndpoints}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {isLoading ? 'Testing...' : 'Test All Endpoints'}
          </button>
          <button
            onClick={clearResults}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Clear Results
          </button>
        </div>
      </div>

      {/* Instructions */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">403 Forbidden Error - Quick Fix</h3>
        <div className="text-blue-700 space-y-2">
          <p><strong>The 403 error means you're not authenticated.</strong> Here's how to fix it:</p>
          <ol className="list-decimal list-inside space-y-1 ml-4">
            <li><strong>Go to login page:</strong> <code className="bg-blue-100 px-1 rounded">http://localhost:3000/auth/login</code></li>
            <li><strong>Log in with an admin account</strong> (user with admin privileges)</li>
            <li><strong>Return to admin pages:</strong> <code className="bg-blue-100 px-1 rounded">http://localhost:3000/dashboard/admin/operations/users</code></li>
            <li><strong>If still getting 403:</strong> Your user account might not have admin privileges</li>
          </ol>
        </div>
      </div>

      {/* Test Results */}
      {testResults.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Test Results</h3>
          {testResults.map((result, index) => (
            <div
              key={index}
              className={`p-4 rounded border ${
                result.success 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-semibold">{result.endpoint}</h4>
                  <p className="text-sm text-gray-600">{result.url}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  result.success ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                }`}>
                  {result.success ? 'SUCCESS' : 'FAILED'}
                </span>
              </div>
              
              <div className="text-sm">
                <p><strong>Status:</strong> {result.status}</p>
                <p><strong>Time:</strong> {result.timestamp}</p>
                
                {result.data && (
                  <div className="mt-2">
                    <strong>Response:</strong>
                    <pre className="mt-1 text-xs bg-white p-2 rounded border overflow-auto max-h-40">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>
                  </div>
                )}
                
                {result.error && (
                  <div className="mt-2 text-red-700">
                    <strong>Error:</strong> {result.error}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Expected Results */}
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h3 className="text-lg font-semibold text-yellow-800 mb-2">Expected Results</h3>
        <div className="text-yellow-700 text-sm space-y-1">
          <p><strong>If you're NOT logged in:</strong> All endpoints will return 403 Forbidden</p>
          <p><strong>If you're logged in as admin:</strong> All endpoints should return 200 with user data</p>
          <p><strong>If you're logged in as non-admin:</strong> All endpoints will return 403 Forbidden</p>
        </div>
      </div>
    </div>
  );
}
