import React, { useState } from 'react';
import { testBackendConnectivity, testBackendHealth } from '../../lib/api/cohorts';
import { Buttons } from '../buttons/index';
import { Wifi, WifiOff, AlertCircle, CheckCircle, RefreshCw, Heart, Activity } from 'lucide-react';

interface BackendConnectivityTestProps {
  onTestComplete?: (result: { connected: boolean; message: string; backendUrl: string }) => void;
}

export function BackendConnectivityTest({ onTestComplete }: BackendConnectivityTestProps) {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{ connected: boolean; message: string; backendUrl: string } | null>(null);
  const [healthResult, setHealthResult] = useState<{ healthy: boolean; message: string; backendUrl: string; details?: any } | null>(null);

  const runTest = async () => {
    setTesting(true);
    setResult(null);
    setHealthResult(null);
    
    try {
      // Test connectivity first
      const connectivityResult = await testBackendConnectivity();
      setResult(connectivityResult);
      
      // If connected, test health
      if (connectivityResult.connected) {
        const healthTestResult = await testBackendHealth();
        setHealthResult(healthTestResult);
      }
      
      onTestComplete?.(connectivityResult);
    } catch (error) {
      const errorResult = {
        connected: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred',
        backendUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000'
      };
      setResult(errorResult);
      onTestComplete?.(errorResult);
    } finally {
      setTesting(false);
    }
  };

  const getStatusIcon = () => {
    if (testing) return <RefreshCw className="animate-spin" size={20} />;
    if (!result) return <Wifi size={20} />;
    return result.connected ? <CheckCircle size={20} /> : <WifiOff size={20} />;
  };

  const getStatusColor = () => {
    if (testing) return 'text-blue-600';
    if (!result) return 'text-gray-600';
    return result.connected ? 'text-green-600' : 'text-red-600';
  };

  const getStatusBgColor = () => {
    if (testing) return 'bg-blue-50 border-blue-200';
    if (!result) return 'bg-gray-50 border-gray-200';
    return result.connected ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200';
  };

  return (
    <div className="bg-white rounded-lg border p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Backend Connectivity Test</h3>
        <Buttons.Primary
          onClick={runTest}
          disabled={testing}
          className="flex items-center gap-2"
        >
          {getStatusIcon()}
          {testing ? 'Testing...' : 'Test Connection'}
        </Buttons.Primary>
      </div>

      {result && (
        <div className="space-y-4">
          <div className={`rounded-lg border p-4 ${getStatusBgColor()}`}>
            <div className="flex items-start gap-3">
              <div className={`flex-shrink-0 ${getStatusColor()}`}>
                {result.connected ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              </div>
              <div className="flex-1">
                <h4 className={`font-medium ${getStatusColor()}`}>
                  {result.connected ? 'Backend Connected' : 'Backend Not Reachable'}
                </h4>
                <p className="text-sm text-gray-700 mt-1">{result.message}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Backend URL: <code className="bg-gray-100 px-1 rounded">{result.backendUrl}</code>
                </p>
              </div>
            </div>
          </div>

          {healthResult && (
            <div className={`rounded-lg border p-4 ${healthResult.healthy ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
              <div className="flex items-start gap-3">
                <div className={`flex-shrink-0 ${healthResult.healthy ? 'text-green-600' : 'text-yellow-600'}`}>
                  {healthResult.healthy ? <Heart size={20} /> : <Activity size={20} />}
                </div>
                <div className="flex-1">
                  <h4 className={`font-medium ${healthResult.healthy ? 'text-green-800' : 'text-yellow-800'}`}>
                    {healthResult.healthy ? 'Backend Health Check Passed' : 'Backend Health Check Failed'}
                  </h4>
                  <p className="text-sm text-gray-700 mt-1">{healthResult.message}</p>
                  {healthResult.details && (
                    <details className="mt-2">
                      <summary className="text-xs text-gray-500 cursor-pointer">View health details</summary>
                      <pre className="text-xs text-gray-600 mt-1 bg-gray-100 p-2 rounded overflow-auto">
                        {JSON.stringify(healthResult.details, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 text-sm text-gray-600">
        <h4 className="font-medium mb-2">Troubleshooting Tips:</h4>
        <ul className="list-disc list-inside space-y-1">
          <li>Ensure the backend server is running on the configured port</li>
          <li>Check that the backend URL in your environment variables is correct</li>
          <li>Verify that the backend server has the cohort creation endpoint implemented</li>
          <li>Check browser console for detailed error messages</li>
          <li><strong>For HTTP 500 errors:</strong> Check backend server logs for internal errors</li>
          <li><strong>For HTTP 500 errors:</strong> Verify database connection and data validation</li>
          <li><strong>For HTTP 500 errors:</strong> Check if required environment variables are set on backend</li>
        </ul>
      </div>
    </div>
  );
}

export default BackendConnectivityTest;
