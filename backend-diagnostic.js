#!/usr/bin/env node

/**
 * Backend Server Diagnostic Script
 * 
 * This script helps diagnose backend server issues by testing connectivity
 * and checking available endpoints.
 * 
 * Usage: node backend-diagnostic.js
 */

const https = require('https');
const http = require('http');

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:9000';

// Remove /api suffix if present
const baseUrl = BACKEND_URL.endsWith('/api') ? BACKEND_URL.slice(0, -4) : BACKEND_URL;

console.log('🔍 Backend Server Diagnostic Tool');
console.log('================================');
console.log(`Backend URL: ${baseUrl}`);
console.log('');

async function testEndpoint(url, method = 'GET') {
  return new Promise((resolve) => {
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: method,
      timeout: 5000,
      headers: {
        'User-Agent': 'Backend-Diagnostic-Tool/1.0'
      }
    };

    const req = client.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          statusText: res.statusMessage,
          headers: res.headers,
          data: data,
          success: res.statusCode >= 200 && res.statusCode < 300
        });
      });
    });

    req.on('error', (error) => {
      resolve({
        status: 0,
        statusText: 'Network Error',
        error: error.message,
        success: false
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        status: 0,
        statusText: 'Timeout',
        error: 'Request timed out after 5 seconds',
        success: false
      });
    });

    req.end();
  });
}

async function runDiagnostics() {
  console.log('1. Testing basic connectivity...');
  const basicTest = await testEndpoint(baseUrl);
  
  if (!basicTest.success) {
    console.log('❌ Basic connectivity failed:');
    console.log(`   Status: ${basicTest.status} ${basicTest.statusText}`);
    console.log(`   Error: ${basicTest.error || 'Unknown error'}`);
    console.log('');
    console.log('🔧 Troubleshooting steps:');
    console.log('   1. Check if the backend server is running');
    console.log('   2. Verify the backend URL is correct');
    console.log('   3. Check if there are any firewall issues');
    console.log('   4. Ensure the backend server is listening on the correct port');
    return;
  }
  
  console.log('✅ Basic connectivity successful');
  console.log(`   Status: ${basicTest.status} ${basicTest.statusText}`);
  console.log('');

  console.log('2. Testing health check endpoints...');
  const healthEndpoints = ['/health', '/api/health', '/status', '/api/status'];
  
  for (const endpoint of healthEndpoints) {
    const healthTest = await testEndpoint(baseUrl + endpoint);
    if (healthTest.success) {
      console.log(`✅ Health check successful at ${endpoint}`);
      console.log(`   Status: ${healthTest.status} ${healthTest.statusText}`);
      if (healthTest.data) {
        try {
          const parsed = JSON.parse(healthTest.data);
          console.log(`   Response: ${JSON.stringify(parsed, null, 2)}`);
        } catch {
          console.log(`   Response: ${healthTest.data.substring(0, 100)}...`);
        }
      }
      break;
    } else {
      console.log(`❌ Health check failed at ${endpoint}: ${healthTest.status} ${healthTest.statusText}`);
    }
  }
  console.log('');

  console.log('3. Testing cohort endpoints...');
  const cohortEndpoints = [
    { path: '/api/admin/cohorts', method: 'GET', description: 'List cohorts' },
    { path: '/api/admin/cohorts', method: 'POST', description: 'Create cohort' }
  ];

  for (const endpoint of cohortEndpoints) {
    const test = await testEndpoint(baseUrl + endpoint.path, endpoint.method);
    console.log(`${endpoint.method} ${endpoint.path} (${endpoint.description}):`);
    console.log(`   Status: ${test.status} ${test.statusText}`);
    
    if (test.status === 401 || test.status === 403) {
      console.log('   ℹ️  Authentication required (this is expected)');
    } else if (test.status === 404) {
      console.log('   ❌ Endpoint not found - may not be implemented');
    } else if (test.status === 500) {
      console.log('   ❌ Server error - check backend logs');
    } else if (test.success) {
      console.log('   ✅ Endpoint is working');
    }
    console.log('');
  }

  console.log('4. Summary and recommendations:');
  console.log('================================');
  
  if (basicTest.success) {
    console.log('✅ Backend server is reachable');
    console.log('✅ Network connectivity is working');
    
    console.log('');
    console.log('🔧 Next steps for HTTP 500 error:');
    console.log('   1. Check backend server logs for detailed error messages');
    console.log('   2. Verify database connection and configuration');
    console.log('   3. Check if all required environment variables are set');
    console.log('   4. Ensure the cohort creation endpoint is properly implemented');
    console.log('   5. Test the endpoint with a tool like Postman or curl');
    console.log('');
    console.log('📝 Example curl command to test:');
    console.log(`   curl -X POST ${baseUrl}/api/admin/cohorts \\`);
    console.log('     -H "Content-Type: application/json" \\');
    console.log('     -H "Authorization: Bearer YOUR_TOKEN" \\');
    console.log('     -d \'{"name":"Test Cohort","description":"Test","start_date":"2024-01-01","end_date":"2024-12-31"}\'');
  } else {
    console.log('❌ Backend server is not reachable');
    console.log('🔧 Please check:');
    console.log('   1. Is the backend server running?');
    console.log('   2. Is the URL correct?');
    console.log('   3. Are there any firewall or network issues?');
  }
}

// Run the diagnostics
runDiagnostics().catch(console.error);
