// models/Project.js
const mongoose = require('mongoose');

const PhaseSkillSchema = new mongoose.Schema({
  skill_name: { type: String },
  team_size: { type: Number, default: 1 },
}, { _id: false });

const PhaseSelectedEmployeeSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  employeeName: { type: String },
  matchScore: { type: Number }, // percent or raw score
  reason: { type: String },
  hoursPerWeek: { type: Number, default: 20 },
}, { _id: false });

const PhaseSchema = new mongoose.Schema({
  // give each phase its own ObjectId
  _id: { type: mongoose.Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() },
  name: { type: String },
  description: { type: String },
  duration: { type: Number },
  start: { type: Date },
  end: { type: Date },
  skills: { type: [PhaseSkillSchema], default: [] },
  tech_stack: { type: [String], default: [] },
  selectedEmployees: { type: [PhaseSelectedEmployeeSchema], default: [] }
}, { _id: true });

const ProjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  problemStatement: { type: String },
  category: { type: String },
  priority: { type: String, default: 'medium' },
  budget: { type: Number, default: 0 },

  startDate: { type: Date },
  endDate: { type: Date },
  deadline: { type: Date },

  // phases array with its own ids
  phases: { type: [PhaseSchema], default: [] },

  // AI analysis container
  aiAnalysis: {
    raw: { type: mongoose.Schema.Types.Mixed },
    skillsRequired: { type: [String], default: [] },
    suggestedRoles: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    timeline: { type: Array, default: [] },
    teamSize: { type: Number }
  },

  files: { type: Array, default: [] },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, default: 'pending' },
  assigned: { type: Boolean, default: false }

}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
