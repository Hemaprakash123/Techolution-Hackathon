#!/usr/bin/env python3
"""
Script to start all services for the complete project
Run this from the project root directory
"""

import subprocess
import sys
import os
import time
import threading

def start_service(name, command, cwd=None):
    """Start a service in a separate thread"""
    def run():
        print(f"🚀 Starting {name}...")
        try:
            if isinstance(command, list):
                subprocess.run(command, cwd=cwd, check=True)
            else:
                subprocess.run(command, shell=True, cwd=cwd, check=True)
        except subprocess.CalledProcessError as e:
            print(f"❌ Error starting {name}: {e}")
        except KeyboardInterrupt:
            print(f"🛑 {name} stopped")
    
    thread = threading.Thread(target=run, daemon=True)
    thread.start()
    return thread

def main():
    print("🚀 Starting all services for the complete project...")
    print("=" * 60)
    
    # Check if we're in the right directory
    if not os.path.exists('backend') or not os.path.exists('frontend'):
        print("❌ Please run this script from the project root directory")
        sys.exit(1)
    
    print("📋 Services to start:")
    print("1. PDF Analyzer Service (Flask) - Port 5005")
    print("2. FastAPI Employee Service - Port 8000") 
    print("3. Backend (Node.js) - Port 5000")
    print("4. Frontend (Vite) - Port 5173")
    print("5. MongoDB - Port 27017 (if not running)")
    print()
    
    # Start PDF Analyzer Service
    pdf_thread = start_service(
        "PDF Analyzer Service", 
        [sys.executable, "start_pdf_analyzer.py"]
    )
    time.sleep(3)  # Give it time to start
    
    # Start FastAPI Employee Service
    fastapi_thread = start_service(
        "FastAPI Employee Service",
        [sys.executable, "start_fastapi_service.py"]
    )
    time.sleep(3)  # Give it time to start
    
    # Start Backend
    backend_thread = start_service(
        "Backend Service",
        ["node", "start_backend.js"]
    )
    time.sleep(3)  # Give it time to start
    
    # Start Frontend
    frontend_thread = start_service(
        "Frontend Service",
        ["npm", "run", "dev"],
        cwd="frontend"
    )
    
    print("\n✅ All services started!")
    print("\n🌐 URLs:")
    print("- Frontend: http://localhost:5173")
    print("- Backend: http://localhost:5000")
    print("- PDF Analyzer: http://127.0.0.1:5005")
    print("- FastAPI Employee Service: http://127.0.0.1:8000")
    
    print("\n📋 Available Features:")
    print("✅ PDF Upload & Analysis (Gemini AI)")
    print("✅ Project Management")
    print("✅ Phase Management")
    print("✅ Employee Selection (AI Matching)")
    print("✅ Employee Assignment")
    print("✅ Phase Completion")
    
    print("\n🎯 Test the complete flow:")
    print("1. Go to http://localhost:5173")
    print("2. Upload a PDF to create a project")
    print("3. View project phases")
    print("4. Select employees for each phase")
    print("5. Complete phases")
    
    print("\nPress Ctrl+C to stop all services")
    print("=" * 60)
    
    try:
        # Keep the main thread alive
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n\n🛑 Stopping all services...")
        print("Services will stop automatically when you close this window")

if __name__ == "__main__":
    main()
