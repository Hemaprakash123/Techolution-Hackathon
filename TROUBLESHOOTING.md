# Troubleshooting Guide

## Common Issues and Solutions

### 1. "No candidates found" Error

**Problem**: When clicking "Select" on a phase, you get "No candidates found"

**Solutions**:
1. **Check if backend is running**:
   ```bash
   # Check if backend is running on port 5000
   curl http://localhost:5000/healthz
   ```

2. **Check if employee service is running**:
   ```bash
   # Check if employee service is running on port 8000
   curl http://localhost:8000/select_employees
   ```

3. **Check if employees exist in database**:
   ```bash
   # Generate mock data
   node generate_mock_employees.js
   ```

4. **Check MongoDB connection**:
   - Make sure MongoDB is running: `mongod`
   - Check your `.env` file has correct `MONGO_URI`

### 2. 404 Error on API Endpoints

**Problem**: `GET http://localhost:5000/api/projects 404 (Not Found)`

**Solutions**:
1. **Start the backend server**:
   ```bash
   node start_backend.js
   # OR
   cd backend && node index.js
   ```

2. **Check if routes are properly mounted**:
   - Look for "Server running on 5000" in console
   - Check for "Registered HTTP endpoints" output

3. **Verify .env file exists**:
   ```bash
   # Should exist in project root
   ls -la .env
   ```

### 3. Employee Service Not Working

**Problem**: Employee selection service returns errors

**Solutions**:
1. **Install Python dependencies**:
   ```bash
   cd "second-model 2/second-model"
   pip install -r requirements.txt
   ```

2. **Start the service**:
   ```bash
   python start_employee_service.py
   # OR
   cd "second-model 2/second-model"
   uvicorn main:app --host 127.0.0.1 --port 8000
   ```

3. **Check service health**:
   ```bash
   curl http://127.0.0.1:8000/select_employees
   ```

### 4. Database Connection Issues

**Problem**: MongoDB connection errors

**Solutions**:
1. **Start MongoDB**:
   ```bash
   mongod
   ```

2. **Check connection string in .env**:
   ```
   MONGO_URI=mongodb://localhost:27017/project-management
   ```

3. **Verify database exists**:
   ```bash
   mongo
   use project-management
   db.employees.find().count()
   ```

### 5. Frontend Not Loading

**Problem**: Frontend shows errors or doesn't load

**Solutions**:
1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Check API base URL**:
   - Verify `frontend/src/utils/api.js` has correct base URL
   - Should be `http://localhost:5000/api`

## Quick Start Commands

```bash
# 1. Complete setup (run once)
node setup_and_run.js

# 2. Start all services (in separate terminals)
# Terminal 1: MongoDB
mongod

# Terminal 2: Employee Service
python start_employee_service.py

# Terminal 3: Backend
node start_backend.js

# Terminal 4: Frontend
cd frontend && npm run dev
```

## Verification Steps

1. **Backend Health**: `curl http://localhost:5000/healthz`
2. **Employee Service**: `curl http://localhost:8000/select_employees`
3. **Frontend**: Open `http://localhost:5173`
4. **Database**: Check MongoDB for employees and projects

## Logs to Check

- **Backend**: Console output from `node start_backend.js`
- **Employee Service**: Console output from `python start_employee_service.py`
- **Frontend**: Browser console (F12)
- **MongoDB**: Default log location or console output

## Environment Variables

Create `.env` file in project root:
```
MONGO_URI=mongodb://localhost:27017/project-management
PORT=5000
SELECTOR_URL=http://127.0.0.1:8000/select_employees
CREATE_MISSING_EMPLOYEES=true
JWT_SECRET=your-secret-key-here
```
