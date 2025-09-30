import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { tokenStorage } from '../../lib/utils/tokenStorage';

export default function AuthDebugger() {
  const { user, token, isLoading } = useAuth();
  const [cookies, setCookies] = useState<Record<string, string>>({});

  useEffect(() => {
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
  }, []);

  const refreshCookies = () => {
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

  const tokenData = tokenStorage.getTokenData();
  const isTokenValid = tokenStorage.isTokenValid();

  return (
    <div style={{ 
      position: 'fixed', 
      top: '10px', 
      right: '10px', 
      background: 'white', 
      border: '1px solid #ccc', 
      padding: '10px', 
      borderRadius: '5px',
      fontSize: '12px',
      maxWidth: '300px',
      zIndex: 9999
    }}>
      <h4>Auth Debug</h4>
      <div>
        <strong>Loading:</strong> {isLoading ? 'Yes' : 'No'}
      </div>
      <div>
        <strong>User:</strong> {user ? `${user.username} (${user.role})` : 'None'}
      </div>
      <div>
        <strong>Token:</strong> {token ? `${token.substring(0, 20)}...` : 'None'}
      </div>
      <div>
        <strong>Token Valid:</strong> {isTokenValid ? 'Yes' : 'No'}
      </div>
      <div>
        <strong>Token Data:</strong> {tokenData ? 'Present' : 'None'}
      </div>
      {tokenData && (
        <div>
          <strong>Expires:</strong> {new Date(tokenData.expiresAt).toLocaleString()}
        </div>
      )}
      <div>
        <strong>Cookies:</strong>
        <button onClick={refreshCookies} style={{ marginLeft: '5px' }}>Refresh</button>
        <div style={{ maxHeight: '100px', overflow: 'auto', marginTop: '5px' }}>
          {Object.entries(cookies).map(([name, value]) => (
            <div key={name}>
              <strong>{name}:</strong> {value.substring(0, 50)}...
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
