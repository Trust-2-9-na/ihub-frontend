/**
 * Example Usage of Secure Token Management System
 * This file demonstrates how to use the new secure token storage and API client
 */

import { apiClient } from '../api/apiClient';
import { tokenStorage } from './tokenStorage';
import { useAuth } from '../../context/AuthContext';

import { Buttons } from '../../components/buttons/index';
// Example 1: Making API calls with automatic token management
export async function exampleApiCalls() {
  try {
    // GET request - automatically handles token refresh
    const profileResponse = await apiClient.get('/api/users/123/profile');
    if (profileResponse.success) {
      console.log('Profile data:', profileResponse.data);
    }

    // POST request with data
    const updateResponse = await apiClient.post('/api/users/123/profile', {
      firstName: 'John',
      lastName: 'Doe'
    });
    
    if (updateResponse.success) {
      console.log('Profile updated successfully');
    }

    // PUT request
    const settingsResponse = await apiClient.put('/api/users/123/settings', {
      theme: 'dark',
      notifications: true
    });

    // DELETE request
    const deleteResponse = await apiClient.delete('/api/users/123/account');

  } catch (error) {
    console.error('API call failed:', error);
  }
}

// Example 2: Manual token management
export function exampleTokenManagement() {
  // Check if user is authenticated
  if (apiClient.isAuthenticated()) {
    console.log('User is authenticated');
    
    // Get current user data
    const user = apiClient.getCurrentUser();
    console.log('Current user:', user);
    
    // Get current token
    const token = apiClient.getCurrentToken();
    console.log('Current token:', token);
    
    // Check token validity
    if (tokenStorage.isTokenValid()) {
      console.log('Token is valid');
      
      // Get time until expiry
      const timeUntilExpiry = tokenStorage.getTimeUntilExpiry();
      console.log('Time until expiry:', timeUntilExpiry, 'ms');
      
      // Check if token needs refresh
      if (tokenStorage.needsRefresh()) {
        console.log('Token needs refresh');
      }
    }
  }
}

// Example 3: Using in React components
export function ExampleComponent() {
  const { 
    user, 
    token, 
    isTokenValid, 
    getTimeUntilExpiry, 
    refreshToken, 
    logout 
  } = useAuth();

  const handleApiCall = async () => {
    try {
      // This will automatically handle token refresh if needed
      const response = await apiClient.get('/api/some-endpoint');
      
      if (response.success) {
        console.log('API call successful:', response.data);
      } else {
        console.error('API call failed:', response.message);
      }
    } catch (error) {
      console.error('API call error:', error);
    }
  };

  const handleManualRefresh = async () => {
    const success = await refreshToken();
    if (success) {
      console.log('Token refreshed successfully');
    } else {
      console.log('Token refresh failed');
    }
  };

  const handleLogout = async () => {
    await logout(); // This will clear tokens and redirect to login
  };

  return (
    <div>
      <h2>Token Status</h2>
      <p>User: {user?.username}</p>
      <p>Token Valid: {isTokenValid() ? 'Yes' : 'No'}</p>
      <p>Time until expiry: {getTimeUntilExpiry()}ms</p>
      
      <Buttons onClick={handleApiCall}>Make API Call</Buttons>
      <Buttons onClick={handleManualRefresh}>Refresh Token</Buttons>
      <Buttons onClick={handleLogout}>Logout</Buttons>
    </div>
  );
}

// Example 4: Backend integration requirements
export const backendRequirements = {
  endpoints: {
    // Token refresh endpoint
    refresh: {
      url: '/auth/refresh',
      method: 'POST',
      body: {
        refreshToken: 'string',
        userId: 'string'
      },
      response: {
        success: 'boolean',
        data: {
          token: 'string',
          refreshToken: 'string (optional)',
          expiresAt: 'number (unix timestamp)',
          user: 'User object'
        }
      }
    },
    
    // Token validation endpoint
    validate: {
      url: '/auth/validate',
      method: 'POST',
      headers: {
        'Authorization': 'Bearer <token>'
      },
      response: {
        valid: 'boolean'
      }
    },
    
    // Logout endpoint
    logout: {
      url: '/auth/logout',
      method: 'POST',
      headers: {
        'Authorization': 'Bearer <token>'
      },
      body: {
        refreshToken: 'string (optional)'
      }
    }
  },
  
  // Login response should include
  loginResponse: {
    data: {
      token: 'string',
      refreshToken: 'string (optional)',
      expiresAt: 'number (unix timestamp)',
      user: {
        id: 'string',
        username: 'string',
        email: 'string',
        role: 'string',
        image: 'string (optional)',
        googleId: 'string (optional)'
      }
    }
  }
};

// Example 5: Environment variables needed
export const requiredEnvVars = {
  NEXT_PUBLIC_API_BASE_URL: 'http://localhost:3001/api', // Your backend API URL
  NEXTAUTH_SECRET: 'your-nextauth-secret',
  GOOGLE_CLIENT_ID: 'your-google-client-id',
  GOOGLE_CLIENT_SECRET: 'your-google-client-secret'
};
