/**
 * Profile Debugger Component
 * Add this to your profile page to debug API issues
 */

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

import { Buttons } from '../buttons/index';
export default function ProfileDebugger() {
  const { user } = useAuth();
  const [debugResults, setDebugResults] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runDebug = async () => {
    setIsLoading(true);
    setDebugResults(null);
    
    try {
      console.log('🚀 Starting Profile API Debug...');
      
      // Basic debug information
      const debugInfo = {
        user: user ? {
          id: user.id,
          username: user.username,
          role: user.role,
          email: user.email
        } : null,
        timestamp: new Date().toISOString(),
        environment: {
          nodeEnv: process.env.NODE_ENV,
          apiUrl: process.env.NEXT_PUBLIC_API_URL || 'Not set'
        },
        localStorage: {
          token: localStorage.getItem('token') ? 'Present' : 'Not found',
          refreshToken: localStorage.getItem('refreshToken') ? 'Present' : 'Not found'
        }
      };
      
      console.log('Debug Info:', debugInfo);
      setDebugResults(debugInfo);
      
    } catch (error) {
      console.error('Debug Error:', error);
      setDebugResults({ error: error instanceof Error ? error.message : 'Unknown error' });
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
