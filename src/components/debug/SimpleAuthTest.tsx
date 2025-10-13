/**
 * Simple Authentication Test - Direct API Test
 * This will help us test the authentication flow step by step
 */

import React, { useState } from 'react';

export default function SimpleAuthTest() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [credentials, setCredentials] = useState({
    email: 'infratel@domain.com',
    password: 'password'
  });

  const testLogin = async () => {
    setIsLoading(true);
    setTestResults([]);
    
    try {
      console.log('🧪 Testing login with:', credentials.email);
      
      // Test login API
      const loginResponse = await fetch('http://localhost:9000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password
        })
      });
      
      const loginData = await loginResponse.json();
      
      const loginResult = {
        step: 'Login',
        status: loginResponse.status,
        success: loginResponse.ok,
        data: loginData,
        timestamp: new Date().toISOString()
      };
      
      setTestResults(prev => [...prev, loginResult]);
      console.log('✅ Login result:', loginResult);
      
      // If login successful, test admin endpoints
      if (loginResponse.ok && loginData.data && loginData.data.token) {
        const token = loginData.data.token;
        
        // Test admin endpoints with token
        const endpoints = [
          { url: '/api/admin/users', name: 'All Users' },
          { url: '/api/admin/students', name: 'Students' },
          { url: '/api/admin/supervisors', name: 'Supervisors' },
          { url: '/api/admin/mentors', name: 'Mentors' }
        ];
        
        for (const endpoint of endpoints) {
          try {
            console.log(`🧪 Testing ${endpoint.name} with token`);
            
            const response = await fetch(`http://localhost:9000${endpoint.url}`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              }
            });
            
            const data = await response.json();
            
            const result = {
              step: endpoint.name,
              status: response.status,
              success: response.ok,
              data: data,
              timestamp: new Date().toISOString()
            };
            
            setTestResults(prev => [...prev, result]);
            console.log(`✅ ${endpoint.name} result:`, result);
            
          } catch (error) {
            const result = {
              step: endpoint.name,
              status: 'ERROR',
              success: false,
              error: error instanceof Error ? error.message : 'Unknown error',
              timestamp: new Date().toISOString()
            };
            
            setTestResults(prev => [...prev, result]);
            console.error(`❌ ${endpoint.name} error:`, error);
          }
          
          // Small delay between requests
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
    } catch (error) {
      const result = {
        step: 'Login',
        status: 'ERROR',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      };
      
      setTestResults(prev => [...prev, result]);
      console.error('❌ Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Direct API Authentication Test</h2>
        <div className="space-x-2">
          <button
            onClick={testLogin}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {isLoading ? 'Testing...' : 'Test Login & API'}
          </button>
          <button
            onClick={clearResults}
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
          >
            Clear Results
          </button>
        </div>
      </div>

      {/* Credentials */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">Test Credentials</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={credentials.email}
              onChange={(e) => setCredentials(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={credentials.password}
              onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Try: <code className="bg-gray-200 px-1 rounded">infratel@domain.com</code> / <code className="bg-gray-200 px-1 rounded">password</code>
        </p>
      </div>

      {/* Instructions */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">What This Test Does</h3>
        <div className="text-blue-700 space-y-2">
          <p>This test will:</p>
          <ol className="list-decimal list-inside space-y-1 ml-4">
            <li>Test login with the provided credentials</li>
            <li>If login succeeds, test all admin API endpoints with the token</li>
            <li>Show you exactly what's happening with authentication</li>
            <li>Help identify if the issue is login or API permissions</li>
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
                  <h4 className="font-semibold">{result.step}</h4>
                  <p className="text-sm text-gray-600">Status: {result.status}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  result.success ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                }`}>
                  {result.success ? 'SUCCESS' : 'FAILED'}
                </span>
              </div>
              
              <div className="text-sm">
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
          <p><strong>If credentials are correct:</strong> Login should succeed, then all admin endpoints should return 200 with data</p>
          <p><strong>If credentials are wrong:</strong> Login should fail with 401/403</p>
          <p><strong>If login works but APIs fail:</strong> Token might not have admin privileges</p>
        </div>
      </div>
    </div>
  );
}
