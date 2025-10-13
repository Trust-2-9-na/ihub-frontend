/**
 * Simple Authentication Status Checker
 * This will help identify the authentication issue
 */

import React, { useState, useEffect } from 'react';

export default function AuthStatusChecker() {
  const [authStatus, setAuthStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    setIsLoading(true);
    
    try {
      // Check if we're in the browser
      if (typeof window === 'undefined') {
        setAuthStatus({ error: 'Not in browser environment' });
        return;
      }

      // Check cookies for authentication data
      const cookies = document.cookie.split(';').reduce((acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        acc[key] = decodeURIComponent(value);
        return acc;
      }, {} as Record<string, string>);

      // Check localStorage
      const localStorage = window.localStorage;
      const sessionStorage = window.sessionStorage;

      // Check for common auth tokens
      const tokenCookie = cookies.token || cookies.auth_token || cookies.access_token;
      const userCookie = cookies.user || cookies.user_data;

      const authData = {
        hasTokenCookie: !!tokenCookie,
        hasUserCookie: !!userCookie,
        tokenPreview: tokenCookie ? tokenCookie.substring(0, 50) + '...' : 'No token',
        userData: userCookie ? JSON.parse(userCookie) : null,
        allCookies: Object.keys(cookies),
        localStorageKeys: Object.keys(localStorage),
        sessionStorageKeys: Object.keys(sessionStorage),
        currentUrl: window.location.href,
        timestamp: new Date().toISOString()
      };

      setAuthStatus(authData);
      
    } catch (error) {
      setAuthStatus({ 
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
    }
  };

  const testApiCall = async () => {
    try {
      const response = await fetch('http://localhost:9000/api/admin/users', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include' // Include cookies
      });
      
      const data = await response.json();
      
      setAuthStatus(prev => ({
        ...prev,
        apiTest: {
          status: response.status,
          statusText: response.statusText,
          success: response.ok,
          data: data,
          headers: Object.fromEntries(response.headers.entries())
        }
      }));
      
    } catch (error) {
      setAuthStatus(prev => ({
        ...prev,
        apiTest: {
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }));
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 bg-white rounded-lg shadow">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Authentication Status Checker</h2>
        <div className="space-x-2">
          <button
            onClick={checkAuthStatus}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Refresh
          </button>
          <button
            onClick={testApiCall}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Test API Call
          </button>
        </div>
      </div>

      {authStatus?.error ? (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <h3 className="text-sm font-medium text-red-800">Error</h3>
          <p className="mt-1 text-sm text-red-700">{authStatus.error}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Authentication Status */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">Authentication Status</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <strong>Has Token Cookie:</strong> 
                <span className={`ml-2 px-2 py-1 rounded text-xs ${
                  authStatus?.hasTokenCookie ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {authStatus?.hasTokenCookie ? '✅ Yes' : '❌ No'}
                </span>
              </div>
              <div>
                <strong>Has User Cookie:</strong> 
                <span className={`ml-2 px-2 py-1 rounded text-xs ${
                  authStatus?.hasUserCookie ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {authStatus?.hasUserCookie ? '✅ Yes' : '❌ No'}
                </span>
              </div>
              <div className="col-span-2">
                <strong>Token Preview:</strong> {authStatus?.tokenPreview}
              </div>
              <div className="col-span-2">
                <strong>Current URL:</strong> {authStatus?.currentUrl}
              </div>
              <div className="col-span-2">
                <strong>Timestamp:</strong> {authStatus?.timestamp}
              </div>
            </div>
          </div>

          {/* User Data */}
          {authStatus?.userData && (
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-blue-800">User Data</h3>
              <pre className="text-sm bg-white p-3 rounded border overflow-auto">
                {JSON.stringify(authStatus.userData, null, 2)}
              </pre>
            </div>
          )}

          {/* Cookies */}
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold mb-3 text-yellow-800">All Cookies</h3>
            <div className="text-sm">
              {authStatus?.allCookies?.length > 0 ? (
                <ul className="list-disc list-inside">
                  {authStatus.allCookies.map((cookie: string) => (
                    <li key={cookie}>{cookie}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-yellow-700">No cookies found</p>
              )}
            </div>
          </div>

          {/* API Test Results */}
          {authStatus?.apiTest && (
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold mb-3 text-purple-800">API Test Results</h3>
              <div className="text-sm">
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <strong>Status:</strong> {authStatus.apiTest.status} {authStatus.apiTest.statusText}
                  </div>
                  <div>
                    <strong>Success:</strong> 
                    <span className={`ml-2 px-2 py-1 rounded text-xs ${
                      authStatus.apiTest.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {authStatus.apiTest.success ? '✅ Yes' : '❌ No'}
                    </span>
                  </div>
                </div>
                {authStatus.apiTest.data && (
                  <div>
                    <strong>Response Data:</strong>
                    <pre className="mt-2 text-xs bg-white p-3 rounded border overflow-auto">
                      {JSON.stringify(authStatus.apiTest.data, null, 2)}
                    </pre>
                  </div>
                )}
                {authStatus.apiTest.error && (
                  <div className="text-red-700">
                    <strong>Error:</strong> {authStatus.apiTest.error}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Recommendations */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-green-800 mb-2">Next Steps</h3>
            <ol className="list-decimal list-inside text-green-700 space-y-1">
              <li>If "Has Token Cookie" is ❌ No, you need to log in</li>
              <li>Go to <code className="bg-green-100 px-1 rounded">http://localhost:3000/auth/login</code></li>
              <li>After logging in, refresh this page</li>
              <li>Click "Test API Call" to verify the API works</li>
              <li>If still getting 403, check if your user has admin privileges</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
