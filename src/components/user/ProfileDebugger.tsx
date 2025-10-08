/**
 * Profile Debugger Component
 * Add this to your profile page to debug API issues
 */

import React, { useState } from 'react';
import { debugProfileAPI } from '../../lib/utils/debugProfileAPI';
import { useAuth } from '../../context/AuthContext';

import { Buttons } from '../buttons';
export default function ProfileDebugger() {
  const { user } = useAuth();
  const [debugResults, setDebugResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runDebug = async () => {
    setIsLoading(true);
    setDebugResults(null);
    
    try {
      console.log('🚀 Starting Profile API Debug...');
      
      // Check environment
      const env = debugProfileAPI.checkEnvironment();
      console.log('Environment:', env);
      
      // Test endpoints
      const endpoints = await debugProfileAPI.testEndpoints();
      console.log('Endpoints:', endpoints);
      
      // Test connectivity
      const connectivity = await debugProfileAPI.testConnectivity();
      console.log('Connectivity:', connectivity);
      
      // Test actual API call if user is logged in
      let apiTest = null;
      if (user) {
        apiTest = await debugProfileAPI.testProfileCall(user.role);
        console.log('API Test:', apiTest);
      }
      
      setDebugResults({
        environment: env,
        endpoints,
        connectivity,
        apiTest,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('Debug Error:', error);
      setDebugResults({ error: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px' }}>
        <h3>Profile API Debugger</h3>
        <p>Please log in to debug profile API</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '20px', backgroundColor: '#f9f9f9' }}>
      <h3>🔍 Profile API Debugger</h3>
      <p>User: {user.username} ({user.role})</p>
      
      <Buttons onClick={runDebug} 
        disabled={isLoading}
        style={{ 
          padding: '10px 20px', 
          backgroundColor: '#007bff', 
          color: 'white', 
          border: 'none', 
          borderRadius: '4px',
          cursor: isLoading ? 'not-allowed' : 'pointer'
        }}
      >
        {isLoading ? 'Running Debug...' : 'Run Debug Test'}
      </Buttons>
      
      {debugResults && (
        <div style={{ marginTop: '20px' }}>
          <h4>Debug Results:</h4>
          <pre style={{ 
            backgroundColor: '#f1f1f1', 
            padding: '10px', 
            borderRadius: '4px',
            overflow: 'auto',
            maxHeight: '400px'
          }}>
            {JSON.stringify(debugResults, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
