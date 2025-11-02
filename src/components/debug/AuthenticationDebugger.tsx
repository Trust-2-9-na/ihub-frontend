import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { tokenStorage } from '../../lib/utils/tokenStorage';
import { apiClient } from '../../lib/api/apiClient';
import { Buttons } from '../buttons/index';
import { CheckCircle, XCircle, AlertCircle, User, Key, Clock } from 'lucide-react';

export function AuthenticationDebugger() {
  const { user, token, isTokenValid } = useAuth();
  const [tokenData, setTokenData] = useState<any>(null);
  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => {
    // Get token data from storage
    const data = tokenStorage.getTokenData();
    setTokenData(data);
  }, []);

  const testAuthentication = async () => {
    try {
      setTestResult({ loading: true });
      
      // Test a simple authenticated request
      const response = await apiClient.request('/api/admin/cohorts', {
        method: 'GET',
        requireAuth: true,
      });
      
      setTestResult({
        success: response.success,
        status: response.status,
        message: response.message,
        data: response.data
      });
    } catch (error) {
      setTestResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        status: 0
      });
    }
  };

  const getStatusIcon = (isValid: boolean) => {
    return isValid ? <CheckCircle className="text-green-600" size={20} /> : <XCircle className="text-red-600" size={20} />;
  };

  const getStatusColor = (isValid: boolean) => {
    return isValid ? 'text-green-800' : 'text-red-800';
  };

  const getStatusBgColor = (isValid: boolean) => {
    return isValid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200';
  };

  return (
    <div className="bg-white rounded-lg border p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Authentication Debugger</h3>
        <Buttons.Primary onClick={testAuthentication} disabled={testResult?.loading}>
          {testResult?.loading ? 'Testing...' : 'Test Auth'}
        </Buttons.Primary>
      </div>

      {/* User Information */}
      <div className={`rounded-lg border p-4 ${getStatusBgColor(!!user)}`}>
        <div className="flex items-start gap-3">
          <User className={`${getStatusColor(!!user)}`} size={20} />
          <div className="flex-1">
            <h4 className={`font-medium ${getStatusColor(!!user)}`}>
              User Authentication Status
            </h4>
            {user ? (
              <div className="mt-2 text-sm text-gray-700">
                <p><strong>Username:</strong> {user.username}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Role:</strong> {user.role}</p>
                {user.adminType && <p><strong>Admin Type:</strong> {user.adminType}</p>}
              </div>
            ) : (
              <p className="text-sm text-gray-700 mt-1">No user logged in</p>
            )}
          </div>
        </div>
      </div>

      {/* Token Information */}
      <div className={`rounded-lg border p-4 ${getStatusBgColor(!!tokenData)}`}>
        <div className="flex items-start gap-3">
          <Key className={`${getStatusColor(!!tokenData)}`} size={20} />
          <div className="flex-1">
            <h4 className={`font-medium ${getStatusColor(!!tokenData)}`}>
              Token Information
            </h4>
            {tokenData ? (
              <div className="mt-2 text-sm text-gray-700">
                <p><strong>Token:</strong> {tokenData.token.substring(0, 20)}...</p>
                <p><strong>Expires:</strong> {new Date(tokenData.expiresAt).toLocaleString()}</p>
                <p><strong>Valid:</strong> {isTokenValid() ? 'Yes' : 'No'}</p>
                {tokenData.refreshToken && (
                  <p><strong>Refresh Token:</strong> {tokenData.refreshToken.substring(0, 20)}...</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-700 mt-1">No token data found</p>
            )}
          </div>
        </div>
      </div>

      {/* API Test Results */}
      {testResult && (
        <div className={`rounded-lg border p-4 ${getStatusBgColor(testResult.success)}`}>
          <div className="flex items-start gap-3">
            {getStatusIcon(testResult.success)}
            <div className="flex-1">
              <h4 className={`font-medium ${getStatusColor(testResult.success)}`}>
                API Authentication Test
              </h4>
              <div className="mt-2 text-sm text-gray-700">
                <p><strong>Status:</strong> {testResult.status || 'Unknown'}</p>
                <p><strong>Success:</strong> {testResult.success ? 'Yes' : 'No'}</p>
                <p><strong>Message:</strong> {testResult.message || testResult.error || 'No message'}</p>
                {testResult.data && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-blue-600">View Response Data</summary>
                    <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto">
                      {JSON.stringify(testResult.data, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Troubleshooting */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="text-blue-600" size={20} />
          <div className="flex-1">
            <h4 className="font-medium text-blue-800">Troubleshooting Tips</h4>
            <ul className="mt-2 text-sm text-blue-700 list-disc list-inside space-y-1">
              <li>If no user is logged in, please log in first</li>
              <li>If token is invalid, try refreshing the page or logging in again</li>
              <li>If API test fails with 401/403, check if your user has admin privileges</li>
              <li>If API test fails with 500, check backend server logs</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthenticationDebugger;
