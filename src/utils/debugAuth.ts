/**
 * Debug utility for authentication and API testing
 */

import { tokenStorage } from '../lib/utils/tokenStorage';
import { apiClient } from '../lib/api/apiClient';

export function debugAuthState() {
  console.log('🔍 === AUTH DEBUG START ===');
  
  // Check token storage
  const tokenData = tokenStorage.getTokenData();
  console.log('🔑 Token Data:', tokenData);
  
  // Check if token is valid
  const isValid = tokenStorage.isTokenValid();
  console.log('✅ Token Valid:', isValid);
  
  // Check if token needs refresh
  const needsRefresh = tokenStorage.needsRefresh();
  console.log('🔄 Needs Refresh:', needsRefresh);
  
  // Get current token
  const currentToken = tokenStorage.getCurrentToken();
  console.log('🎫 Current Token:', currentToken ? currentToken.substring(0, 50) + '...' : 'null');
  
  // Check API client authentication
  const isAuthenticated = apiClient.isAuthenticated();
  console.log('🔐 API Client Authenticated:', isAuthenticated);
  
  // Get current user
  const currentUser = apiClient.getCurrentUser();
  console.log('👤 Current User:', currentUser);
  
  console.log('🔍 === AUTH DEBUG END ===');
}

export async function testApiCall(endpoint: string) {
  console.log(`🧪 Testing API call to: ${endpoint}`);
  
  try {
    const response = await apiClient.get(endpoint);
    console.log('✅ API Response:', response);
    return response;
  } catch (error) {
    console.error('❌ API Error:', error);
    return null;
  }
}

export async function testAllUserEndpoints() {
  console.log('🧪 === TESTING ALL USER ENDPOINTS ===');
  
  const endpoints = [
    '/api/admin/users',
    '/api/admin/students', 
    '/api/admin/supervisors',
    '/api/admin/mentors'
  ];
  
  for (const endpoint of endpoints) {
    console.log(`\n🔗 Testing: ${endpoint}`);
    await testApiCall(endpoint);
  }
  
  console.log('🧪 === ENDPOINT TESTING COMPLETE ===');
}
