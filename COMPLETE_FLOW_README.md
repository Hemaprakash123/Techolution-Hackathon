# Complete Employee Selection Flow

This document describes the complete flow for employee selection and phase management in your project.

## 🎯 Complete User Flow

### 1. **Project Selection**
- User navigates to project detail page
- Clicks "View Phases" button to see all project phases

### 2. **Phase Overview**
- User sees a grid of all project phases
- Each phase shows:
  - Phase name and description
  - Required skills
  - Duration and status
  - Number of assigned employees
- User clicks on any phase to view details

### 3. **Phase Detail Page**
- Shows complete phase information
- Displays currently assigned team members
- Provides "Select Employees" button for AI matching
- Shows phase completion status

### 4. **Employee Selection**
- User clicks "Select Employees"
- System sends phase data to Flask API
- Flask API returns AI-matched employees with:
  - Name, role, and experience
  - Skills and fit percentage
  - Previous projects
  - Availability

### 5. **Employee Assignment**
- User reviews matched employees
- Clicks "Assign" next to desired employees
- System assigns employees to the phase
- Phase shows updated team composition

### 6. **Phase Completion**
- User clicks "Complete Phase" when ready
- System marks phase as completed (completed: true)
- Phase status updates across the application

## 🏗️ Architecture

### Frontend Components
- **Phases.jsx**: Phase overview page
- **PhaseDetail.jsx**: Individual phase management
- **ProjectDetail.jsx**: Updated with "View Phases" button

### Backend APIs
- **Node.js/Express**: Main backend with MongoDB
- **Flask API**: Employee matching service

### Data Flow
```
Frontend → Node.js Backend → MongoDB (Projects/Phases)
Frontend → Flask API → Employee Matching → JSON Response
```

## 🚀 Quick Start

### 1. Complete Setup
```bash
python setup_complete_flow.py
```

### 2. Start Services (4 terminals)
```bash
# Terminal 1: MongoDB
mongod

# Terminal 2: Flask API
python flask_employee_api.py

# Terminal 3: Backend
node start_backend.js

# Terminal 4: Frontend
cd frontend && npm run dev
```

### 3. Access Application
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Flask API: http://localhost:5001

## 📁 File Structure

```
project/
├── frontend/src/pages/
│   ├── Phases.jsx              # Phase overview page
│   ├── PhaseDetail.jsx         # Phase detail page
│   └── ProjectDetail.jsx       # Updated with phases button
├── flask_employee_api.py       # Flask API for employee matching
├── flask_requirements.txt      # Flask dependencies
├── employee_data.json          # Sample employee data
├── generate_mock_employees.js  # MongoDB employee generator
└── setup_complete_flow.py     # Complete setup script
```

## 🔧 API Endpoints

### Flask API (Port 5001)
- `POST /api/match-employees` - Get AI-matched employees for a phase
- `POST /api/assign-employee` - Assign employee to phase
- `POST /api/complete-phase` - Mark phase as completed
- `GET /health` - Health check

### Node.js Backend (Port 5000)
- `GET /api/projects` - List all projects
- `GET /api/projects/:id` - Get project details
- `POST /api/projects/:id/select-candidates` - Legacy employee selection
- `POST /api/projects/:id/assign-phase` - Legacy phase assignment

## 📊 Data Models

### Phase Object
```json
{
  "_id": "phase_id",
  "name": "Phase Name",
  "description": "Phase description",
  "skills": [{"skill_name": "JavaScript"}, {"skill_name": "React"}],
  "start": "2025-01-01",
  "end": "2025-03-31",
  "teamSize": 3,
  "completed": false,
  "selectedEmployees": [
    {
      "employee": "employee_id",
      "employeeName": "John Smith",
      "role": "Developer",
      "hoursPerWeek": 20,
      "assignedAt": "2025-01-15T10:00:00Z"
    }
  ]
}
```

### Employee Object (Flask API)
```json
{
  "id": "1",
  "name": "John Smith",
  "skills": ["JavaScript", "React", "Node.js"],
  "role": "Full Stack Developer",
  "experience": "5 years",
  "availability": "40 hours/week",
  "fit_percentage": 85,
  "reason": "Matched 3 out of 4 required skills"
}
```

## 🎨 UI Features

### Phase Overview Page
- Grid layout of all phases
- Status indicators (Completed/In Progress)
- Skill tags and duration display
- Click to navigate to phase details

### Phase Detail Page
- Complete phase information
- Assigned team display
- AI employee matching
- Phase completion controls
- Real-time status updates

### Employee Selection Modal
- AI-matched employee list
- Fit percentage and reasoning
- Skill tags and experience
- One-click assignment
- Real-time updates

## 🔄 State Management

### Phase Status
- `completed: false` - Phase in progress
- `completed: true` - Phase completed
- Visual indicators throughout UI

### Employee Assignment
- Real-time updates when assigning
- Conflict prevention (no double assignment)
- Persistent storage in MongoDB

## 🐛 Troubleshooting

### Common Issues
1. **Flask API not responding**: Check if running on port 5001
2. **No employees found**: Verify employee_data.json exists
3. **Assignment fails**: Check MongoDB connection
4. **Phase not updating**: Refresh page or check backend logs

### Debug Steps
1. Check all services are running
2. Verify API endpoints are accessible
3. Check browser console for errors
4. Review backend logs for issues

## 🚀 Future Enhancements

- Real-time notifications for assignments
- Advanced filtering and search
- Team collaboration features
- Performance analytics
- Mobile responsive design
- Advanced AI matching algorithms
