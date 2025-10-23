#!/usr/bin/env node

/**
 * Start Backend Server Script
 * This script starts the IHMS backend server with proper error handling
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting IHMS Backend Server...\n');

// Check if we're in the right directory
const serverFile = path.join(__dirname, 'ihms-backend-server.js');

// Start the server
const server = spawn('node', [serverFile], {
  stdio: 'inherit',
  cwd: __dirname
});

server.on('error', (error) => {
  console.error('❌ Failed to start backend server:', error.message);
  console.log('\n💡 Make sure you have Node.js installed and are in the correct directory.');
  process.exit(1);
});

server.on('close', (code) => {
  if (code !== 0) {
    console.error(`❌ Backend server exited with code ${code}`);
  } else {
    console.log('✅ Backend server stopped gracefully');
  }
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down backend server...');
  server.kill('SIGINT');
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down backend server...');
  server.kill('SIGTERM');
});

console.log('📋 Backend server is starting...');
console.log('💡 Press Ctrl+C to stop the server\n');



