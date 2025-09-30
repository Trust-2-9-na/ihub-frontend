import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { tokenStorage } from '../lib/utils/tokenStorage';

export default function AuthTestPage() {
  const { user, token, isLoading, login, logout } = useAuth();
  const [tokenData, setTokenData] = useState<any>(null);
  const [cookies, setCookies] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadData = () => {
      const data = tokenStorage.getTokenData();
      setTokenData(data);
      
      // Get all cookies
      const cookieString = document.cookie;
      const cookieObj: Record<string, string> = {};
      
      if (cookieString) {
        cookieString.split(';').forEach(cookie => {
          const [name, value] = cookie.trim().split('=');
          if (name && value) {
            cookieObj[name] = value;
          }
        });
      }
      
      setCookies(cookieObj);
    };

    loadData();
    
    // Refresh data every second
    const interval = setInterval(loadData, 1000);
    return () => clearInterval(interval);
  }, []);

  const testLogin = () => {
    const testTokenData = {
      token: 'test-token-' + Date.now(),
      expiresAt: Date.now() + (60 * 60 * 1000), // 1 hour
      user: {
        id: 'test-user',
        username: 'testuser',
        email: 'test@example.com',
        role: 'student' as const
      }
    };
    
    login(testTokenData);
  };

  const testLogout = async () => {
    await logout();
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>Authentication Test Page</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <button onClick={testLogin} style={{ marginRight: '10px', padding: '10px' }}>
          Test Login
        </button>
        <button onClick={testLogout} style={{ padding: '10px' }}>
          Test Logout
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div>
          <h2>Auth Context State</h2>
          <div><strong>Loading:</strong> {isLoading ? 'Yes' : 'No'}</div>
          <div><strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'None'}</div>
          <div><strong>Token:</strong> {token ? token.substring(0, 50) + '...' : 'None'}</div>
        </div>

        <div>
          <h2>Token Storage</h2>
          <div><strong>Token Data:</strong></div>
          <pre style={{ background: '#f5f5f5', padding: '10px', borderRadius: '5px' }}>
            {tokenData ? JSON.stringify(tokenData, null, 2) : 'None'}
          </pre>
          <div><strong>Is Valid:</strong> {tokenStorage.isTokenValid() ? 'Yes' : 'No'}</div>
        </div>
      </div>

      <div style={{ marginTop: '20px' }}>
        <h2>Cookies</h2>
        <div style={{ background: '#f5f5f5', padding: '10px', borderRadius: '5px' }}>
          {Object.entries(cookies).map(([name, value]) => (
            <div key={name}>
              <strong>{name}:</strong> {value.substring(0, 100)}...
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '20px' }}>
        <h2>Raw Cookie String</h2>
        <div style={{ background: '#f5f5f5', padding: '10px', borderRadius: '5px', wordBreak: 'break-all' }}>
          {document.cookie || 'No cookies'}
        </div>
      </div>
    </div>
  );
}
