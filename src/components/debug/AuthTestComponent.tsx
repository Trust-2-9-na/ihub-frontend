/**
 * Simple Authentication Test Component
 * This will help us debug the authentication issue
 */

import React, { useState, useEffect } from 'react';
import { tokenStorage } from '../../lib/utils/tokenStorage';
import { apiClient } from '../../lib/api/apiClient';

export default function AuthTestComponent() {
  const [authState, setAuthState] = useState<any>(null);
  const [testResults, setTestResults] = useState<any[]>([]);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = () => {
    const tokenData = tokenStorage.getTokenData();
    const isValid = tokenStorage.isTokenValid();
    const currentUser = apiClient.getCurrentUser();
    const isAuthenticated = apiClient.isAuthenticated();
    const currentToken = apiClient.getCurrentToken();

    setAuthState({
      hasTokenData: !!tokenData,
      tokenValid: isValid,
      currentUser,
      isAuthenticated,
      hasToken: !!currentToken,
      tokenPreview: currentToken ? currentToken.substring(0, 50) + '...' : 'No token',
      tokenExpiry: tokenData ? new Date(tokenData.expiresAt).toISOString() : 'No expiry',
      timeUntilExpiry: tokenData ? Math.round((tokenData.expiresAt - Date.now()) / 1000 / 60) : 0
    });
  };

  const testApiCall = async (endpoint: string) => {
    console.log(`🧪 Testing: ${endpoint}`);
    
    try {
      const response = await apiClient.get(endpoint);
      const result = {
        endpoint,
        success: true,
        status: response.status,
        message: response.message,
        hasData: !!response.data
      };
      
      setTestResults(prev => [...prev, result]);
      console.log(`✅ ${endpoint}:`, result);
      
    } catch (error) {
      const result = {
        endpoint,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      
      setTestResults(prev => [...prev, result]);
      console.error(`❌ ${endpoint}:`, error);
    }
  };

  const testAllEndpoints = async () => {
    setTestResults([]);
    const endpoints = [
      '/api/admin/users',
      '/api/admin/students',
      '/api/admin/supervisors',
      '/api/admin/mentors'
    ];

    for (const endpoint of endpoints) {
      await testApiCall(endpoint);
      // Small delay between requests
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Authentication Debug Panel</h2>
      
      {/* Auth State */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Current Authentication State</h3>
        <div className="bg-gray-50 p-4 rounded-lg">
          {authState ? (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <strong>Has Token Data:</strong> {authState.hasTokenData ? '✅ Yes' : '❌ No'}
              </div>
              <div>
                <strong>Token Valid:</strong> {authState.tokenValid ? '✅ Yes' : '❌ No'}
              </div>
              <div>
                <strong>API Authenticated:</strong> {authState.isAuthenticated ? '✅ Yes' : '❌ No'}
              </div>
              <div>
                <strong>Has Token:</strong> {authState.hasToken ? '✅ Yes' : '❌ No'}
              </div>
              <div className="col-span-2">
                <strong>Token Preview:</strong> {authState.tokenPreview}
              </div>
              <div className="col-span-2">
                <strong>Token Expiry:</strong> {authState.tokenExpiry}
              </div>
              <div className="col-span-2">
                <strong>Time Until Expiry:</strong> {authState.timeUntilExpiry} minutes
              </div>
              <div className="col-span-2">
                <strong>Current User:</strong> 
                <pre className="mt-2 text-xs bg-white p-2 rounded border">
                  {JSON.stringify(authState.currentUser, null, 2)}
                </pre>
              </div>
            </div>
          ) : (
            <p>Loading auth state...</p>
          )}
        </div>
      </div>

      {/* Test Controls */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">API Testing</h3>
        <div className="flex space-x-3">
          <button
            onClick={checkAuthState}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Refresh Auth State
          </button>
          <button
            onClick={testAllEndpoints}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Test All Endpoints
          </button>
          <button
            onClick={clearResults}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Clear Results
          </button>
        </div>
      </div>

      {/* Test Results */}
      {testResults.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-800">Test Results</h3>
          <div className="space-y-2">
            {testResults.map((result, index) => (
              <div
                key={index}
                className={`p-3 rounded border ${
                  result.success 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <strong>{result.endpoint}</strong>
                    {result.success ? (
                      <div className="text-sm text-green-700">
                        ✅ Success - Status: {result.status} - Message: {result.message}
                      </div>
                    ) : (
                      <div className="text-sm text-red-700">
                        ❌ Error: {result.error}
                      </div>
                    )}
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    result.success ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                  }`}>
                    {result.success ? 'SUCCESS' : 'FAILED'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
