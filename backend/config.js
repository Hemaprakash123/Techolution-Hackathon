// Backend configuration
module.exports = {
  // MongoDB Connection
  MONGO_URI: process.env.MONGO_URI || 'mongodb+srv://hemaprakash:hemaprakash123$@cluster0.dp4do.mongodb.net/Hackathon-techolution?retryWrites=true&w=majority&appName=Cluster0',
  
  // Server Configuration
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // PDF Analyzer Service (Flask)
  ANALYZER_URL: process.env.ANALYZER_URL || 'http://127.0.0.1:5005/analyze_pdf',
  ANALYZER_FIELD: process.env.ANALYZER_FIELD || 'file',
  ANALYZER_TIMEOUT: process.env.ANALYZER_TIMEOUT || 120000,
  
  // Employee Selection Service (FastAPI)
  SELECTOR_URL: process.env.SELECTOR_URL || 'http://127.0.0.1:8000/analyze_phase',
  
  // JWT Secret (for authentication)
  JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
  
  // Email Configuration (optional)
  EMAIL_HOST: process.env.EMAIL_HOST || 'smtp.gmail.com',
  EMAIL_PORT: process.env.EMAIL_PORT || 587,
  EMAIL_USER: process.env.EMAIL_USER || '',
  EMAIL_PASS: process.env.EMAIL_PASS || ''
};

