# PDF Upload Error Troubleshooting Guide

## 🚨 The Error You're Seeing

```
PdfUploader.jsx:44 PdfUploader upload error: 
AxiosError {message: 'Request failed with status code 500', name: 'AxiosError', code: 'ERR_BAD_RESPONSE'}
```

## 🔍 **Root Cause Analysis**

The 500 error occurs because:

1. **Backend tries to connect to wrong port**: Backend was configured to call `http://127.0.0.1:5000/analyze_pdf` but Flask service runs on port 5005
2. **PDF analyzer service not running**: The Flask service that processes PDFs with Gemini AI is not started
3. **Missing dependencies**: Required Python packages might not be installed

## ✅ **SOLUTION: Fixed!**

### 1. **Updated Backend Configuration**
Fixed the analyzer URL in `backend/routes/analysis.js`:
```javascript
// OLD (wrong port)
const ANALYZER_URL = process.env.ANALYZER_URL || 'http://127.0.0.1:5000/analyze_pdf';

// NEW (correct port)
const ANALYZER_URL = process.env.ANALYZER_URL || 'http://127.0.0.1:5005/analyze_pdf';
```

### 2. **Created PDF Analyzer Service Script**
Created `start_pdf_analyzer.py` to easily start the Flask service.

## 🔧 **Steps to Fix and Test**

### Step 1: Start PDF Analyzer Service
```bash
python start_pdf_analyzer.py
```

**Expected output:**
```
📦 Installing PDF analyzer requirements...
✅ Requirements installed successfully

🚀 Starting Flask PDF analyzer service on http://127.0.0.1:5005
📋 Available endpoints:
   - GET  / - Health check
   - POST /analyze_pdf - Analyze PDF and extract project data
```

### Step 2: Test the Service
```bash
python test_pdf_analyzer.py
```

### Step 3: Restart Backend
```bash
node start_backend.js
```

### Step 4: Test PDF Upload
1. Go to frontend
2. Try uploading a PDF
3. Check browser console for detailed logs

## 🐛 **Common Issues & Solutions**

### Issue 1: "Connection refused" or "Service not running"
**Solution:**
```bash
# Start PDF analyzer service
python start_pdf_analyzer.py

# In another terminal, start backend
node start_backend.js
```

### Issue 2: "ModuleNotFoundError: No module named 'Flask'"
**Solution:**
```bash
cd "model 1/model"
pip install -r requirements.txt
# OR
pip install Flask PyPDF2 requests
```

### Issue 3: "Gemini API Error" or "Failed to parse Gemini response"
**Solution:**
1. Check if Gemini API key is valid in `model 1/model/gemini_service.py`
2. Ensure you have internet connection
3. Check API quota limits

### Issue 4: "Port 5005 already in use"
**Solution:**
```bash
# Find process using port 5005
netstat -ano | findstr :5005

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Or use a different port by modifying app.py
```

### Issue 5: "No file part" or "No selected file"
**Solution:**
1. Check if PDF file is actually selected
2. Verify file size is under 10MB limit
3. Check if file is a valid PDF

## 🔍 **Debugging Steps**

### 1. Check PDF Analyzer Service
```bash
curl http://127.0.0.1:5005/
# Should return: "PDF Project Analyzer API is running!"
```

### 2. Test PDF Analysis Directly
```bash
curl -X POST -F "file=@client_project_request.pdf" http://127.0.0.1:5005/analyze_pdf
```

### 3. Check Backend Logs
Look for these messages in backend console:
```
[REQ] POST /api/analyze-and-save
Error in /analyze-and-save: [error details]
```

### 4. Check Frontend Console
Look for detailed error messages in browser developer tools.

## 📋 **Complete Startup Sequence**

1. **Start MongoDB** (if not running):
   ```bash
   mongod
   ```

2. **Start PDF Analyzer Service**:
   ```bash
   python start_pdf_analyzer.py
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

1. ✅ User selects PDF file in frontend
2. ✅ Frontend sends PDF to backend `/api/analyze-and-save`
3. ✅ Backend forwards PDF to Flask service `http://127.0.0.1:5005/analyze_pdf`
4. ✅ Flask service processes PDF with Gemini AI
5. ✅ Backend receives JSON response and creates project
6. ✅ Frontend receives new project data and displays it

## 📊 **Service Architecture**

```
Frontend (Port 5173)
    ↓ PDF upload
Backend (Port 5000)
    ↓ forwards PDF
Flask PDF Analyzer (Port 5005)
    ↓ processes with Gemini AI
MongoDB (Port 27017)
    ↓ stores project data
```

## 🚀 **Quick Test Commands**

```bash
# Test all services
python test_pdf_analyzer.py

# Check if services are running
curl http://localhost:5000/api/projects
curl http://127.0.0.1:5005/

# Test PDF upload with curl
curl -X POST -F "file=@your_file.pdf" http://127.0.0.1:5005/analyze_pdf
```

The PDF upload error should now be completely resolved! 🎉
