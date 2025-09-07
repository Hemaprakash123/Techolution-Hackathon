// server/routes/employees.js
const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');

// GET /api/employees  -> list employees
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find().lean();
    return res.json(employees);
  } catch (err) {
    console.error('GET /api/employees error:', err);
    return res.status(500).json({ message: 'Server error fetching employees' });
  }
});

// GET /api/employees/:id
router.get('/:id', async (req, res) => {
  try {
    const emp = await Employee.findById(req.params.id).lean();
    if (!emp) return res.status(404).json({ message: 'Employee not found' });
    return res.json(emp);
  } catch (err) {
    console.error('GET /api/employees/:id error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/employees  -> create (simple, no auth here to make early dev easy)
router.post('/', async (req, res) => {
  try {
    const payload = req.body || {};
    // Normalize skills if provided as string
    if (payload.skills && typeof payload.skills === 'string') {
      payload.skills = payload.skills.split(/[,;|\n]/).map(s => s.trim()).filter(Boolean);
    }
    const e = new Employee(payload);
    await e.save();
    return res.status(201).json(e);
  } catch (err) {
    console.error('POST /api/employees error:', err);
    return res.status(400).json({ message: err.message || 'Failed to create employee' });
  }
});

// PUT /api/employees/:id  -> update
router.put('/:id', async (req, res) => {
  try {
    const updated = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    return res.json(updated);
  } catch (err) {
    console.error('PUT /api/employees/:id error:', err);
    return res.status(400).json({ message: err.message || 'Failed to update' });
  }
});

// DELETE /api/employees/:id
router.delete('/:id', async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Employee deleted' });
  } catch (err) {
    console.error('DELETE /api/employees/:id error:', err);
    return res.status(500).json({ message: 'Failed to delete' });
  }
});

module.exports = router;
