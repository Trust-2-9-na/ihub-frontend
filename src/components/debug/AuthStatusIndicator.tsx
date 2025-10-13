/**
 * Simple Authentication Status Indicator
 * Shows current login status and provides quick login link
 */

import React, { useState, useEffect } from 'react';

export default function AuthStatusIndicator() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    setIsLoading(true);
    
    try {
      // Check cookies for authentication
      const cookies = document.cookie.split(';').reduce((acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        acc[key] = decodeURIComponent(value);
        return acc;
      }, {} as Record<string, string>);

      const hasToken = !!cookies.token || !!cookies.auth_token || !!cookies.access_token;
      const userData = cookies.user ? JSON.parse(cookies.user) : null;

      setIsLoggedIn(hasToken);
      setUserInfo(userData);
      
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsLoggedIn(false);
      setUserInfo(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    window.location.href = '/auth/login';
  };

  const handleLogout = () => {
    // Clear cookies
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    
    // Reload page
    window.location.reload();
  };

  if (isLoading) {
    return (
      <div className="fixed top-4 right-4 bg-gray-100 border border-gray-300 rounded-lg p-3 shadow-lg">
        <div className="flex items-center space-x-2">
          <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          <span className="text-sm text-gray-600">Checking auth...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-4 right-4 bg-white border border-gray-300 rounded-lg p-3 shadow-lg z-50">
      {isLoggedIn ? (
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium text-green-700">Logged In</span>
          </div>
          {userInfo && (
            <div className="text-xs text-gray-600">
              <div><strong>User:</strong> {userInfo.username || userInfo.email}</div>
              <div><strong>Role:</strong> {userInfo.role}</div>
              {userInfo.adminType && <div><strong>Admin Type:</strong> {userInfo.adminType}</div>}
            </div>
          )}
          <button
            onClick={handleLogout}
            className="text-xs text-red-600 hover:text-red-800 underline"
          >
            Logout
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 bg-red-500 rounded-full"></div>
            <span className="text-sm font-medium text-red-700">Not Logged In</span>
          </div>
          <div className="text-xs text-gray-600">
            <p>403 errors occur because you're not authenticated.</p>
          </div>
          <button
            onClick={handleLogin}
            className="w-full text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
          >
            Login Now
          </button>
        </div>
      )}
    </div>
  );
}
