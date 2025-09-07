#!/usr/bin/env python3
"""
Updated setup script for the project with FastAPI service
This script will:
1. Install all dependencies
2. Generate mock employee data
3. Start all services
"""

import subprocess
import sys
import os
import json
import time

def run_command(command, cwd=None, description=""):
    """Run a command and return success status"""
    print(f"📋 {description or command}")
    try:
        result = subprocess.run(command, shell=True, cwd=cwd, check=True, capture_output=True, text=True)
        if result.stdout:
            print(result.stdout)
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Error: {e.stderr}")
        return False

def main():
    print("🚀 Setting up updated project flow with FastAPI...\n")
    
    # Check if we're in the right directory
    if not os.path.exists('backend') or not os.path.exists('frontend'):
        print("❌ Please run this script from the project root directory")
        sys.exit(1)
    
    # 1. Create .env file if it doesn't exist
    if not os.path.exists('.env'):
        print("📝 Creating .env file...")
        env_content = """MONGO_URI=mongodb+srv://hemaprakash:hemaprakash123$@cluster0.dp4do.mongodb.net/Hackathon-techolution?retryWrites=true&w=majority&appName=Cluster0
PORT=5000
SELECTOR_URL=http://127.0.0.1:8000/select_employees
CREATE_MISSING_EMPLOYEES=true
JWT_SECRET=your-secret-key-here
"""
        with open('.env', 'w') as f:
            f.write(env_content)
        print("✅ .env file created")
    
    # 2. Install backend dependencies
    print("\n📦 Installing backend dependencies...")
    if not run_command('npm install', './backend', 'Installing backend dependencies'):
        print("❌ Failed to install backend dependencies")
        return
    
    # 3. Install frontend dependencies
    print("\n📦 Installing frontend dependencies...")
    if not run_command('npm install', './frontend', 'Installing frontend dependencies'):
        print("❌ Failed to install frontend dependencies")
        return
    
    # 4. Install FastAPI dependencies
    print("\n📦 Installing FastAPI dependencies...")
    if not run_command('pip install -r requirements.txt', './second-model 3/second-model', 'Installing FastAPI dependencies'):
        print("❌ Failed to install FastAPI dependencies")
        return
    
    # 5. Generate mock employee data for MongoDB
    print("\n👥 Generating mock employee data for MongoDB...")
    if not run_command('node generate_mock_employees.js', '.', 'Generating mock employees'):
        print("❌ Failed to generate mock employee data")
        return
    
    print("\n✅ Setup completed successfully!")
    print("\n🎯 To start all services, run these commands in separate terminals:")
    print("\n1. Start MongoDB (if not running):")
    print("   mongod")
    print("\n2. Start FastAPI service:")
    print("   python start_fastapi_service.py")
    print("\n3. Start Backend:")
    print("   node start_backend.js")
    print("\n4. Start Frontend:")
    print("   cd frontend && npm run dev")
    
    print("\n🌐 URLs:")
    print("- Frontend: http://localhost:5173")
    print("- Backend: http://localhost:5000")
    print("- FastAPI Service: http://127.0.0.1:8000")
    
    print("\n📋 Updated Flow:")
    print("1. Go to project detail page")
    print("2. Click 'View Phases' button")
    print("3. Click on any phase to view details")
    print("4. Click 'Select Employees' to get AI-matched candidates from FastAPI")
    print("5. Assign employees and complete the phase")
    
    print("\n🔗 FastAPI Endpoints:")
    print("- POST http://127.0.0.1:8000/analyze_phase - Get matched employees")
    print("- POST http://127.0.0.1:8000/assign_employee - Assign employee")
    print("- POST http://127.0.0.1:8000/complete_phase - Complete phase")

if __name__ == "__main__":
    main()
