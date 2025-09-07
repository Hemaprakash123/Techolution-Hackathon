# CORS Error Troubleshooting Guide

## 🚨 The Error You're Seeing

```
Access to fetch at 'http://127.0.0.1:8000/analyze_phase' from origin 'http://localhost:5173' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## ✅ **SOLUTION: CORS Fixed!**

I've added CORS middleware to the FastAPI service. Here's what was fixed:

### 1. **Updated FastAPI Service** (`second-model 3/second-model/main.py`)
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 2. **Added Health Check Endpoints**
- `GET http://127.0.0.1:8000/` - Basic health check
- `GET http://127.0.0.1:8000/health` - Detailed health status

## 🔧 **Steps to Fix and Test**

### Step 1: Restart FastAPI Service
```bash
# Stop the current FastAPI service (Ctrl+C)
# Then restart it:
python start_fastapi_service.py
```

### Step 2: Test the Service
```bash
# Run the test script:
python test_fastapi_service.py
```

### Step 3: Check in Browser
1. Open `http://127.0.0.1:8000/` in your browser
2. You should see: `{"status": "FastAPI service is running", "message": "Employee matching service is ready"}`

### Step 4: Test from Frontend
1. Open browser developer tools (F12)
2. Go to Console tab
3. Click "Select Employees" button
4. Check console logs for detailed debugging info

## 🐛 **Common Issues & Solutions**

### Issue 1: "FastAPI service is not running"
**Solution:**
```bash
cd "second-model 3/second-model"
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### Issue 2: "ModuleNotFoundError: No module named 'fastapi'"
**Solution:**
```bash
pip install fastapi uvicorn sentence-transformers pymongo certifi pydantic
```

### Issue 3: "Connection refused"
**Solution:**
1. Make sure FastAPI is running on port 8000
2. Check if another service is using port 8000
3. Try a different port: `--port 8001`

### Issue 4: "No employees found"
**Solution:**
1. Make sure MongoDB has employee data
2. Run: `node generate_mock_employees.js`
3. Check MongoDB connection in FastAPI logs

## 🔍 **Debugging Steps**

### 1. Check FastAPI Service Status
```bash
curl http://127.0.0.1:8000/health
```

### 2. Test CORS Preflight
```bash
curl -X OPTIONS http://127.0.0.1:8000/analyze_phase \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type"
```

### 3. Test Actual Request
```bash
curl -X POST http://127.0.0.1:8000/analyze_phase \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:5173" \
  -d '{"_id": 1, "duration": 90, "name": "Test", "skills": [{"skill_name": "JavaScript", "team_size": 1}], "tech_stack": ["React"]}'
```

## 📋 **Complete Startup Sequence**

1. **Start MongoDB** (if not running):
   ```bash
   mongod
   ```

2. **Start FastAPI Service**:
   ```bash
   python start_fastapi_service.py
   ```

3. **Start Backend**:
   ```bash
   node start_backend.js
   ```

4. **Start Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

## 🎯 **Expected Flow After Fix**

1. ✅ Frontend loads at `http://localhost:5173`
2. ✅ Navigate to project → phases → phase detail
3. ✅ Click "Select Employees" button
4. ✅ FastAPI service responds with matched employees
5. ✅ Employees display in modal with assign buttons
6. ✅ Assignment and completion work properly

## 📞 **Still Having Issues?**

If you're still seeing CORS errors:

1. **Clear browser cache** (Ctrl+Shift+R)
2. **Check browser console** for detailed error messages
3. **Verify all services are running** on correct ports
4. **Run the test script** to verify FastAPI is working
5. **Check network tab** in browser dev tools to see actual requests

The CORS issue should now be completely resolved! 🎉
