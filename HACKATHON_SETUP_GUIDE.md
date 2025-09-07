# Tech Hackathon Project Setup Guide

## 🚀 Quick Start

### Option 1: Use the Batch File (Windows)
1. Double-click `start_hackathon.bat`
2. Wait for all services to start
3. Open http://localhost:5173 in your browser

### Option 2: Manual Start
Run these commands in separate terminal windows:

```bash
# Terminal 1: PDF Analyzer Service
python start_pdf_analyzer.py

# Terminal 2: FastAPI Employee Service  
python start_fastapi_service.py

# Terminal 3: Backend Service
node start_backend.js

# Terminal 4: Frontend Service
cd frontend
npm run dev
```

## 📋 Services Overview

| Service | Port | Purpose | Technology |
|---------|------|---------|------------|
| Frontend | 5173 | React UI | React + Vite + Tailwind |
| Backend | 5000 | API Server | Node.js + Express + MongoDB |
| PDF Analyzer | 5005 | PDF Analysis | Flask + Gemini AI |
| Employee Service | 8000 | Employee Matching | FastAPI + Sentence Transformers |

## 🔧 Configuration

### Backend Configuration
The backend uses `backend/config.js` for configuration. Key settings:
- MongoDB URI: Connected to your Atlas cluster
- PDF Analyzer URL: http://127.0.0.1:5005/analyze_pdf
- Employee Service URL: http://127.0.0.1:8000/analyze_phase

### Frontend Configuration
The frontend API is configured in `frontend/src/utils/api.js`:
- Base URL: http://localhost:5000/api
- Automatic token handling for authentication

## 🎯 Features

### ✅ Working Features
1. **PDF Upload & Analysis**
   - Upload PDF files
   - AI-powered project extraction using Gemini
   - Automatic project creation

2. **Project Management**
   - View all projects
   - Project details with phases
   - AI analysis insights

3. **Employee Selection**
   - AI-powered employee matching
   - Skill-based recommendations
   - Assignment to project phases

4. **Phase Management**
   - View project phases
   - Assign employees to phases
   - Mark phases as completed

### 🔧 Technical Stack
- **Frontend**: React 19, Vite, Tailwind CSS, Axios
- **Backend**: Node.js, Express, MongoDB, JWT
- **AI Services**: 
  - Flask + Gemini AI (PDF analysis)
  - FastAPI + Sentence Transformers (Employee matching)
- **Database**: MongoDB Atlas

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill processes on specific ports
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   ```

2. **MongoDB Connection Issues**
   - Check your internet connection
   - Verify MongoDB Atlas credentials in `backend/config.js`

3. **PDF Analyzer Not Working**
   - Ensure Flask service is running on port 5005
   - Check if Gemini API key is configured

4. **Employee Service Not Working**
   - Ensure FastAPI service is running on port 8000
   - Check if MongoDB connection is working

### Service Health Checks
- Backend: http://localhost:5000/healthz
- PDF Analyzer: http://127.0.0.1:5005/
- Employee Service: http://127.0.0.1:8000/health

## 📁 Project Structure

```
Tech Hackathon/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/          # Page components
│   │   └── utils/          # API utilities
├── backend/                 # Node.js backend
│   ├── routes/             # API routes
│   ├── models/             # MongoDB models
│   └── config.js           # Configuration
├── model 1/model/           # PDF Analyzer (Flask)
├── second-model 3/second-model/  # Employee Service (FastAPI)
└── start_hackathon.bat     # Windows startup script
```

## 🎉 Demo Flow

1. **Start all services** using the batch file
2. **Open** http://localhost:5173
3. **Upload a PDF** to create a new project
4. **View the project** and its AI-extracted phases
5. **Go to phases** and select employees for each phase
6. **Assign employees** using the AI recommendations
7. **Complete phases** as work progresses

## 🔐 Authentication

The system includes basic authentication:
- Sign up/Login functionality
- JWT token-based authentication
- Protected routes for project management

## 📊 Database

The project uses MongoDB Atlas with the following collections:
- `users`: User accounts
- `projects`: Project data with phases
- `employees`: Employee profiles and skills

## 🚀 Deployment Notes

For production deployment:
1. Set proper environment variables
2. Use production MongoDB instance
3. Configure proper CORS settings
4. Set up SSL certificates
5. Use process managers (PM2 for Node.js)

## 📞 Support

If you encounter issues:
1. Check the console logs in each terminal
2. Verify all services are running on correct ports
3. Check network connectivity
4. Ensure all dependencies are installed

---

**Good luck with your hackathon submission! 🎉**

