// Debug component to check authentication status
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { tokenStorage } from '../../lib/utils/tokenStorage';

export default function AuthDebug() {
  const { user, token, isLoading, isTokenValid } = useAuth();
  const [tokenData, setTokenData] = useState<any>(null);
  const [cookies, setCookies] = useState<string>('');

  useEffect(() => {
    // Get token data from storage
    const data = tokenStorage.getTokenData();
    setTokenData(data);

    // Get all cookies
    if (typeof window !== 'undefined') {
      setCookies(document.cookie);
    }
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 max-w-md z-50">
      <h3 className="font-bold text-lg mb-2">Auth Debug</h3>
      
      <div className="space-y-2 text-sm">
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
          <strong>Token Valid:</strong> {isTokenValid() ? 'Yes' : 'No'}
        </div>
        
        <div>
          <strong>Token Data:</strong> {tokenData ? 'Present' : 'None'}
        </div>
        
        {tokenData && (
          <div>
            <strong>Expires At:</strong> {new Date(tokenData.expiresAt).toLocaleString()}
          </div>
        )}
        
        <div>
          <strong>Cookies:</strong>
          <pre className="text-xs bg-gray-100 p-1 rounded mt-1 max-h-20 overflow-y-auto">
            {cookies}
          </pre>
        </div>
      </div>
    </div>
  );
}
