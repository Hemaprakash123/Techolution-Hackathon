// routes/analysis.js  (append or replace part of your existing analysis routes)
// Requires: npm i axios form-data
const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const Project = require('../models/Project');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// Config: analyzer endpoint and field name come from config for flexibility
const config = require('../config');
const ANALYZER_URL = config.ANALYZER_URL;
const ANALYZER_FIELD = 'file'; // PDF analyzer expects 'file' field

// Helper: map analyzer JSON -> Project document payload
function mapAnalyzerJsonToProject(extracted, userId, fileMeta) {
  // defensive guards
  extracted = extracted || {};

  // pick a name if provided or derive from problem_statement
  const name = extracted.projectName || extracted.name || (extracted.problem_statement ? extracted.problem_statement.slice(0, 80) : 'AI Generated Project');

  const description = extracted.description || extracted.problem_statement || '';

  // parse priority and budget
  const priority = (extracted.priority || (extracted.priority_level) || 'medium').toString().toLowerCase();
  const budget = extracted.budget ? Number(extracted.budget) : (extracted.budget_amount ? Number(extracted.budget_amount) : 0);

  // dates
  const endDate = extracted.end_date || extracted.endDate || extracted.deadline || null;
  const startDate = extracted.start_date || extracted.startDate || null;

  // map phases (your sample uses phases array with name, duration, skills array)
  const phasesRaw = Array.isArray(extracted.phases) ? extracted.phases : (Array.isArray(extracted.timeline) ? extracted.timeline : []);
  const phases = phasesRaw.map(ph => ({
    name: ph.name || ph.title || null,
    duration: ph.duration ?? ph.days ?? ph.hours ?? null,
    start: ph.start ? new Date(ph.start) : undefined,
    end: ph.end ? new Date(ph.end) : undefined,
    description: ph.description || null,
    skills: Array.isArray(ph.skills) ? ph.skills.map(s => ({
      skill_name: s.skill_name || s.name || s.skill || null,
      team_size: s.team_size ?? s.teamSize ?? null
    })) : [],
    tech_stack: ph.tech_stack || ph.techStack || ph.technologies || []
  }));

  // derive a flattened skillsRequired list
  const skillsRequired = [];
  phases.forEach(ph => {
    (ph.skills || []).forEach(sk => {
      if (sk.skill_name && !skillsRequired.includes(sk.skill_name.toLowerCase())) {
        skillsRequired.push(sk.skill_name.toLowerCase());
      }
    });
  });

  // team size heuristic: sum of team_size across phases' skills (if present)
  let teamSize = null;
  try {
    const sum = phases.reduce((acc, ph) => {
      const s = (ph.skills || []).reduce((a, sk) => a + (Number(sk.team_size) || 0), 0);
      return acc + s;
    }, 0);
    if (sum > 0) teamSize = sum;
  } catch (_) { teamSize = null; }

  // build project payload matching models/Project.js
  const projectPayload = {
    name,
    description,
    problemStatement: extracted.problem_statement || extracted.problem_statement || null,
    category: (extracted.category || extracted.type || 'other').toString().toLowerCase(),
    priority,
    budget,
    startDate: startDate ? new Date(startDate) : undefined,
    endDate: endDate ? new Date(endDate) : undefined,
    deadline: endDate ? new Date(endDate) : undefined,
    phases,
    files: [{
      filename: fileMeta.originalname || fileMeta.filename,
      originalName: fileMeta.originalname || fileMeta.filename,
      mimetype: fileMeta.mimetype,
      size: fileMeta.size,
      path: fileMeta.path || 'ai-analyzed',
      uploadedAt: new Date()
    }],
    aiAnalysis: {
      raw: extracted,
      skillsRequired,
      projectLevel: extracted.projectLevel || extracted.project_level || null,
      suggestedRoles: extracted.suggestedRoles || extracted.suggested_roles || [],
      technologies: extracted.technologies || extracted.tech_stack || [],
      timeline: extracted.timeline || phasesRaw || [],
      teamSize,
      analyzedAt: new Date()
    },
    createdBy: userId,
    status: 'pending',
    assigned: false
  };

  return projectPayload;
}

// POST /api/analyze-and-save
// body: form-data with pdf file under field ANALYZER_FIELD (default 'file')
// this route forwards file to the external analyzer, maps & saves project
router.post('/analyze-and-save', authMiddleware, upload.single('pdfFile'), async (req, res) => {
  try {
    console.log('📁 PDF Upload request received:', {
      filename: req.file?.originalname,
      size: req.file?.size,
      mimetype: req.file?.mimetype,
      userId: req.user?.id
    });

    if (!req.file) return res.status(400).json({ error: 'No PDF file uploaded.' });

    // Build form-data to forward
    const form = new FormData();
    // PDF analyzer expects 'file' field
    form.append(ANALYZER_FIELD, req.file.buffer, { 
      filename: req.file.originalname, 
      contentType: req.file.mimetype 
    });

    console.log('🚀 Forwarding to PDF analyzer:', ANALYZER_URL);

    // Post to analyzer
    const analyzerRes = await axios.post(ANALYZER_URL, form, {
      headers: {
        ...form.getHeaders()
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      timeout: config.ANALYZER_TIMEOUT
    });

    console.log('✅ PDF analyzer response received:', analyzerRes.status);

    // analyzer should return JSON
    const analyzerData = (analyzerRes && analyzerRes.data) ? analyzerRes.data : null;
    if (!analyzerData) {
      return res.status(502).json({ error: 'Analyzer returned no data' });
    }

    // If analyzer wraps JSON inside .result or .data, try to normalize
    const extractedJson = analyzerData.result || analyzerData.data || analyzerData || null;

    // Map to Project and save
    console.log('📊 Analyzer response:', JSON.stringify(extractedJson, null, 2));
    
    const projectPayload = mapAnalyzerJsonToProject(extractedJson, req.user.id, {
      originalname: req.file.originalname, mimetype: req.file.mimetype, size: req.file.size
    });

    console.log('📋 Mapped project payload:', JSON.stringify(projectPayload, null, 2));

    // Create and save
    const project = new Project(projectPayload);
    await project.save();
    await project.populate('createdBy', 'name email username');
    
    console.log('✅ Project saved successfully:', project._id);

    // Success: return the new project and analyzer's raw response for transparency
    return res.status(201).json({
      message: 'Analyzer returned data; project created',
      project,
      rawAnalyzerResponse: analyzerData
    });

  } catch (err) {
    console.error('❌ Error in /analyze-and-save:', err.message || err);
    console.error('❌ Error details:', {
      code: err.code,
      status: err.response?.status,
      statusText: err.response?.statusText,
      data: err.response?.data
    });
    
    // Enhanced error logging
    if (err.code === 'ECONNREFUSED') {
      console.error('❌ Connection refused - PDF analyzer service not running');
      console.error('   Start it with: python start_pdf_analyzer.py');
      return res.status(503).json({ 
        error: 'PDF analyzer service not available', 
        details: 'Please start the PDF analyzer service',
        solution: 'Run: python start_pdf_analyzer.py'
      });
    }
    
    if (err.code === 'ENOTFOUND') {
      console.error('❌ Service not found - check analyzer URL');
      return res.status(503).json({ 
        error: 'PDF analyzer service not found', 
        details: 'Check if service is running on correct port',
        solution: 'Verify analyzer URL configuration'
      });
    }
    
    // if analyzer responded with non-200, include details
    if (err.response && err.response.data) {
      console.error('❌ Analyzer error body:', err.response.data);
      return res.status(502).json({ 
        error: 'PDF analyzer service error', 
        details: err.response.data,
        status: err.response.status
      });
    }
    
    return res.status(500).json({ 
      error: 'Failed to analyze and save project', 
      details: err.message || err.toString(),
      code: err.code || 'UNKNOWN_ERROR'
    });
  }
});

module.exports = router;
