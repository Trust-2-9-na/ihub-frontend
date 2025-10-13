/**
 * Comprehensive API and Auth Debugging Tool
 */

import { tokenStorage } from '../lib/utils/tokenStorage';
import { apiClient } from '../lib/api/apiClient';

export interface DebugInfo {
  hasToken: boolean;
  tokenValid: boolean;
  needsRefresh: boolean;
  currentUser: any;
  apiAuthenticated: boolean;
  tokenExpiry: string;
  timeUntilExpiry: number;
}

export function getDebugInfo(): DebugInfo {
  const tokenData = tokenStorage.getTokenData();
  const isValid = tokenStorage.isTokenValid();
  const needsRefresh = tokenStorage.needsRefresh();
  const currentUser = apiClient.getCurrentUser();
  const isAuthenticated = apiClient.isAuthenticated();
  const timeUntilExpiry = tokenStorage.getTimeUntilExpiry();
  
  return {
    hasToken: !!tokenData,
    tokenValid: isValid,
    needsRefresh,
    currentUser,
    apiAuthenticated: isAuthenticated,
    tokenExpiry: tokenData ? new Date(tokenData.expiresAt).toISOString() : 'No token',
    timeUntilExpiry
  };
}

export function logDebugInfo() {
  const debugInfo = getDebugInfo();
  
  console.log('🔍 === COMPREHENSIVE DEBUG INFO ===');
  console.log('🔑 Token Status:', {
    hasToken: debugInfo.hasToken,
    isValid: debugInfo.tokenValid,
    needsRefresh: debugInfo.needsRefresh,
    expiresAt: debugInfo.tokenExpiry,
    timeUntilExpiry: `${Math.round(debugInfo.timeUntilExpiry / 1000 / 60)} minutes`
  });
  
  console.log('👤 User Info:', debugInfo.currentUser);
  
  console.log('🔐 API Client Status:', {
    authenticated: debugInfo.apiAuthenticated,
    currentToken: apiClient.getCurrentToken() ? 'Present' : 'Missing'
  });
  
  console.log('🌐 API Base URL:', process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000');
  
  console.log('🔍 === END DEBUG INFO ===');
  
  return debugInfo;
}

export async function testAuthEndpoint() {
  console.log('🧪 Testing authentication endpoint...');
  
  try {
    // Test a simple authenticated endpoint first
    const response = await apiClient.get('/api/auth/me');
    console.log('✅ Auth endpoint response:', response);
    return response;
  } catch (error) {
    console.error('❌ Auth endpoint error:', error);
    return null;
  }
}

export async function testAdminEndpoints() {
  console.log('🧪 Testing admin endpoints...');
  
  const endpoints = [
    '/api/admin/users',
    '/api/admin/students',
    '/api/admin/supervisors', 
    '/api/admin/mentors'
  ];
  
  const results = [];
  
  for (const endpoint of endpoints) {
    console.log(`\n🔗 Testing: ${endpoint}`);
    try {
      const response = await apiClient.get(endpoint);
      console.log(`✅ ${endpoint}:`, {
        success: response.success,
        status: response.status,
        message: response.message
      });
      results.push({ endpoint, success: true, response });
    } catch (error) {
      console.error(`❌ ${endpoint}:`, error);
      results.push({ endpoint, success: false, error });
    }
  }
  
  console.log('🧪 === ENDPOINT TESTING COMPLETE ===');
  return results;
}

export function checkUserPermissions(user: any) {
  console.log('🔐 Checking user permissions...');
  
  if (!user) {
    console.log('❌ No user data available');
    return false;
  }
  
  console.log('👤 User details:', {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
    adminType: user.adminType
  });
  
  const hasAdminRole = user.role === 'admin' || user.role === 'systemadmin' || user.role === 'opsadmin';
  const hasAdminType = user.adminType === 'SystemAdmin' || user.adminType === 'OpsAdmin';
  
  console.log('🔑 Permission check:', {
    hasAdminRole,
    hasAdminType,
    canAccessAdmin: hasAdminRole || hasAdminType
  });
  
  return hasAdminRole || hasAdminType;
}
