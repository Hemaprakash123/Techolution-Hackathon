#!/usr/bin/env node
/**
 * Script to start the backend server
 * Run with: node start_backend.js
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('Starting backend server...');

// Change to backend directory Sampath
process.chdir(path.join(__dirname, 'backend'));

// Start the server
const server = spawn('node', ['index.js'], {
  stdio: 'inherit',
  shell: true
});

server.on('error', (err) => {
  console.error('Failed to start server:', err);
});

server.on('close', (code) => {
  console.log(`Server process exited with code ${code}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  server.kill('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down server...');
  server.kill('SIGTERM');
  process.exit(0);
});
