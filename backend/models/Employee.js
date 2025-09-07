// models/Employee.js
const mongoose = require('mongoose');

const EmployeeSchema = new mongoose.Schema({
  employee_name: { type: String, required: true },
  email: { type: String },
  employee_role: { type: String }, // Full Time, Part Time, Intern, etc.
  skill_set: { type: [String], default: [] },
  skill_set_raw: { type: [String], default: [] }, // alternative field
  previous_projects: { type: [String], default: [] },
  // availability stored as start/end dates (preferred) but we also keep a raw string
  availabilityStart: { type: Date },
  availabilityEnd: { type: Date },
  availabilityRaw: { type: String },

  // capacity bookkeeping
  capacityHours: { type: Number, default: 40 },
  committedHours: { type: Number, default: 0 },

  salary: { type: Number, default: 0 },

  // optional metadata
  tags: { type: [String], default: [] },

}, { timestamps: true });

module.exports = mongoose.model('Employee', EmployeeSchema);
