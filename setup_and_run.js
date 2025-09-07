#!/usr/bin/env node
/**
 * Complete setup script for the project
 * This script will:
 * 1. Generate mock employee data
 * 2. Start the employee selection service
 * 3. Start the backend server
 */

const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Setting up the project...\n');

async function runCommand(command, cwd = process.cwd(), description = '') {
  return new Promise((resolve, reject) => {
    console.log(`📋 ${description || command}`);
    const child = exec(command, { cwd }, (error, stdout, stderr) => {
      if (error) {
        console.error(`❌ Error: ${error.message}`);
        reject(error);
        return;
      }
      if (stderr) {
        console.log(`⚠️  ${stderr}`);
      }
      if (stdout) {
        console.log(stdout);
      }
      resolve();
    });
  });
}

async function checkFileExists(filePath) {
  return fs.promises.access(filePath).then(() => true).catch(() => false);
}

async function main() {
  try {
    // Check if .env file exists
    const envExists = await checkFileExists('.env');
    if (!envExists) {
      console.log('📝 Creating .env file...');
      const envContent = `MONGO_URI=mongodb://localhost:27017/project-management
PORT=5000
SELECTOR_URL=http://127.0.0.1:8000/select_employees
CREATE_MISSING_EMPLOYEES=true
JWT_SECRET=your-secret-key-here
`;
      fs.writeFileSync('.env', envContent);
      console.log('✅ .env file created');
    }

    // Install backend dependencies
    console.log('\n📦 Installing backend dependencies...');
    await runCommand('npm install', './backend', 'Installing backend dependencies');

    // Install frontend dependencies
    console.log('\n📦 Installing frontend dependencies...');
    await runCommand('npm install', './frontend', 'Installing frontend dependencies');

    // Install employee service dependencies
    console.log('\n📦 Installing employee service dependencies...');
    await runCommand('pip install -r requirements.txt', './second-model 2/second-model', 'Installing Python dependencies');

    // Generate mock employee data
    console.log('\n👥 Generating mock employee data...');
    await runCommand('node generate_mock_employees.js', '.', 'Generating mock employees');

    console.log('\n✅ Setup completed successfully!');
    console.log('\n🎯 To start the services:');
    console.log('1. Start MongoDB (if not running): mongod');
    console.log('2. Start employee service: python start_employee_service.py');
    console.log('3. Start backend: node start_backend.js');
    console.log('4. Start frontend: cd frontend && npm run dev');
    console.log('\n🌐 URLs:');
    console.log('- Frontend: http://localhost:5173');
    console.log('- Backend: http://localhost:5000');
    console.log('- Employee Service: http://localhost:8000');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  }
}

main();
