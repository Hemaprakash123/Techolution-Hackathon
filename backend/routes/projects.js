// // routes/projects.js
// const express = require('express');
// const Project = require('../models/Project');
// const Employee = require('../models/Employee');
// const mongoose = require('mongoose');

// const router = express.Router();

// function daysOverlap(aStart, aEnd, bStart, bEnd) {
//   try {
//     if (!aStart || !aEnd || !bStart || !bEnd) return 0;
//     const s = Math.max(aStart.getTime(), bStart.getTime());
//     const e = Math.min(aEnd.getTime(), bEnd.getTime());
//     if (e <= s) return 0;
//     const msPerDay = 1000 * 60 * 60 * 24;
//     return Math.ceil((e - s) / msPerDay);
//   } catch (e) { return 0; }
// }

// // --- list / create --- //
// router.get('/', async (req, res) => {
//   try {
//     const projects = await Project.find().lean();
//     return res.json({ projects });
//   } catch (err) {
//     console.error('GET /api/projects error', err);
//     return res.status(500).json({ message: 'Failed to list projects' });
//   }
// });

// router.post('/', async (req, res) => {
//   try {
//     const p = new Project(req.body || {});
//     await p.save();
//     return res.status(201).json({ project: p });
//   } catch (err) {
//     console.error('POST /api/projects error', err);
//     return res.status(400).json({ message: err.message });
//   }
// });

// // --- get project --- //
// router.get('/:id', async (req, res) => {
//   try {
//     const project = await Project.findById(req.params.id)
//       .populate('createdBy', 'name email username')
//       .populate('phases.selectedEmployees.employee', 'employee_name email skill_set capacityHours committedHours availabilityStart availabilityEnd salary employee_role')
//       .lean();

//     if (!project) return res.status(404).json({ message: 'Project not found' });
//     return res.json({ project });
//   } catch (err) {
//     console.error('GET /api/projects/:id error', err);
//     return res.status(500).json({ message: 'Server error' });
//   }
// });

// /**
//  * select-candidates: same as previous logic (scoring) - returns top candidates
//  * body: { phaseIndex, topN }
//  */
// router.post('/:id/select-candidates', async (req, res) => {
//   try {
//     const { phaseIndex = 0, topN = 10 } = req.body || {};
//     const project = await Project.findById(req.params.id).lean();
//     if (!project) return res.status(404).json({ message: 'Project not found' });

//     const phase = project.phases && project.phases[phaseIndex];
//     if (!phase) return res.status(400).json({ message: 'Phase not found' });

//     const phaseSkills = (phase.skills || []).map(s => (s.skill_name || '').toString().trim().toLowerCase()).filter(Boolean);
//     const phaseTech = (phase.tech_stack || []).map(t => t.toString().trim().toLowerCase()).filter(Boolean);

//     const phaseStart = phase.start ? new Date(phase.start) : (project.startDate ? new Date(project.startDate) : null);
//     const phaseEnd = phase.end ? new Date(phase.end) : (project.endDate ? new Date(project.endDate) : (project.deadline ? new Date(project.deadline) : null));

//     const employees = await Employee.find().lean();
//     if (!Array.isArray(employees) || employees.length === 0) {
//       return res.json({ candidates: [], phaseIndex, phaseName: phase.name });
//     }

//     const extractTokens = (emp) => {
//       const tokens = new Set();
//       const fields = [emp.skill_set, emp.skills, emp.skill_set_raw, emp.skillSet, emp.tech_stack, emp.techStack, emp.technologies];
//       fields.forEach(f => {
//         if (!f) return;
//         if (Array.isArray(f)) f.forEach(x => x && tokens.add(String(x).toLowerCase()));
//         else if (typeof f === 'string') String(f).split(/[,;|\/\n]+/).map(x => x.trim()).filter(Boolean).forEach(x => tokens.add(x.toLowerCase()));
//       });
//       if (Array.isArray(emp.previous_projects)) emp.previous_projects.forEach(pp => {
//         String(pp).split(/\s+/).map(t => t.trim()).filter(Boolean).forEach(t => tokens.add(t.toLowerCase()));
//       });
//       if (emp.employee_role) tokens.add(String(emp.employee_role).toLowerCase());
//       return Array.from(tokens);
//     };

//     const scored = employees.map(emp => {
//       const tokens = extractTokens(emp);
//       const skillMatches = phaseSkills.filter(rs => tokens.includes(rs)).length;
//       const techMatches = phaseTech.filter(t => tokens.includes(t)).length;

//       const empStart = emp.availabilityStart ? new Date(emp.availabilityStart) : null;
//       const empEnd = emp.availabilityEnd ? new Date(emp.availabilityEnd) : null;
//       const availOverlapDays = (phaseStart && phaseEnd && empStart && empEnd) ? daysOverlap(phaseStart, phaseEnd, empStart, empEnd) : 0;

//       let projectMatch = 0;
//       if (Array.isArray(emp.previous_projects)) {
//         emp.previous_projects.forEach(pp => {
//           for (const tok of [...phaseSkills, ...phaseTech]) {
//             if (pp && pp.toLowerCase().includes(tok)) { projectMatch += 1; break; }
//           }
//         });
//       }

//       let roleScore = 0.6;
//       const role = (emp.employee_role || '').toLowerCase();
//       if (role.includes('full')) roleScore = 1;
//       else if (role.includes('part')) roleScore = 0.6;
//       else if (role.includes('intern')) roleScore = 0.3;

//       const salaryScore = emp.salary ? (1 / (emp.salary + 1)) : 1;
//       const rawScore = (skillMatches * 5) + (techMatches * 3) + (availOverlapDays * 0.1) + (projectMatch * 2) + (roleScore * 3) + (salaryScore * 10);

//       return {
//         employee: emp,
//         rawScore,
//         reason: `Matched skills:${skillMatches} tech:${techMatches} availDays:${availOverlapDays} prevHits:${projectMatch}`
//       };
//     });

//     const maxRaw = Math.max(...scored.map(s => s.rawScore), 1);
//     const normalized = scored.map(s => ({
//       id: s.employee._id,
//       name: s.employee.employee_name || s.employee.name || s.employee.email || 'Unknown',
//       email: s.employee.email,
//       role: s.employee.employee_role,
//       skill_set: s.employee.skill_set || [],
//       availableHours: Math.max(0, (s.employee.capacityHours || 40) - (s.employee.committedHours || 0)),
//       rawScore: s.rawScore,
//       fitPercent: Math.round((s.rawScore / maxRaw) * 100),
//       reason: s.reason
//     }));

//     normalized.sort((a,b) => b.rawScore - a.rawScore);

//     return res.json({ candidates: normalized.slice(0, topN), phaseIndex, phaseName: phase.name });
//   } catch (err) {
//     console.error('POST /api/projects/:id/select-candidates error', err);
//     return res.status(500).json({ message: 'Server error', details: err.message });
//   }
// });

// /**
//  * assign-phase
//  * Body: { phaseIndex: number, employeeIds: [ObjectId], hoursPerWeek: number }
//  * Append selected employees to phase.selectedEmployees if no conflict, else return 400 with message.
//  */
// router.post('/:id/assign-phase', async (req, res) => {
//   try {
//     const { phaseIndex = 0, employeeIds = [], hoursPerWeek = 20 } = req.body || {};
//     const project = await Project.findById(req.params.id);
//     if (!project) return res.status(404).json({ message: 'Project not found' });

//     if (!Array.isArray(employeeIds) || employeeIds.length === 0) {
//       return res.status(400).json({ message: 'employeeIds required' });
//     }

//     const phase = project.phases && project.phases[phaseIndex];
//     if (!phase) return res.status(400).json({ message: 'Phase not found' });

//     // Phase window
//     const pStart = phase.start ? new Date(phase.start) : (project.startDate ? new Date(project.startDate) : null);
//     const pEnd = phase.end ? new Date(phase.end) : (project.endDate ? new Date(project.endDate) : (project.deadline ? new Date(project.deadline) : null));

//     // Check for conflicts for each requested employee
//     const employees = await Employee.find({ _id: { $in: employeeIds } }).lean();
//     const conflicts = [];

//     for (const emp of employees) {
//       // check across the same project's phases if this employee is already assigned to a different phase
//       for (let i = 0; i < (project.phases || []).length; i++) {
//         if (i === phaseIndex) continue;
//         const otherPhase = project.phases[i];
//         const selected = (otherPhase.selectedEmployees || []).some(sel => {
//           const idStr = String(sel.employee || sel.employeeId || sel.employeeId);
//           return idStr === String(emp._id);
//         });
//         if (selected) {
//           // check overlap
//           const oStart = otherPhase.start ? new Date(otherPhase.start) : null;
//           const oEnd = otherPhase.end ? new Date(otherPhase.end) : null;
//           const overlapDays = (pStart && pEnd && oStart && oEnd) ? daysOverlap(pStart, pEnd, oStart, oEnd) : 0;
//           if (overlapDays > 0) {
//             conflicts.push(`Employee ${emp.employee_name || emp.name} is already assigned to phase "${otherPhase.name}" (overlap ${overlapDays} days)`);
//           }
//         }
//       }

//       // check employee capacity versus committedHours
//       const availHours = Math.max(0, (emp.capacityHours || 40) - (emp.committedHours || 0));
//       if (hoursPerWeek > availHours) {
//         conflicts.push(`Employee ${emp.employee_name || emp.name} has insufficient availability: needs ${hoursPerWeek} hrs/wk but only ${availHours} free`);
//       }
//     }

//     if (conflicts.length > 0) {
//       return res.status(400).json({ message: 'Conflicts detected', conflicts });
//     }

//     // compute selected entries
//     const selectedEntries = (await Promise.all(employees.map(async (emp) => {
//       // compute a matchScore heuristically (optional) - put raw integer
//       const matchScore = Math.round((emp.matchScore || 0));
//       return {
//         employee: emp._id,
//         employeeName: emp.employee_name || emp.name || '',
//         matchScore,
//         reason: `Assigned via UI`,
//         hoursPerWeek
//       };
//     }))) || [];

//     // Append (or replace, choose append)
//     project.phases[phaseIndex].selectedEmployees = project.phases[phaseIndex].selectedEmployees.concat(selectedEntries);

//     // update project's assigned flag
//     project.assigned = true;
//     await project.save();

//     // Optionally update employee.committedHours (we'll increment committedHours by hoursPerWeek)
//     // update employees in DB: increment committedHours
//     await Promise.all(employees.map(emp => {
//       const add = Number(hoursPerWeek) || 0;
//       return Employee.findByIdAndUpdate(emp._id, { $inc: { committedHours: add } }).exec();
//     }));

//     // return updated project populated
//     const updated = await Project.findById(req.params.id)
//       .populate('phases.selectedEmployees.employee', 'employee_name email skill_set capacityHours committedHours availabilityStart availabilityEnd salary employee_role')
//       .lean();

//     return res.json({ message: 'Assigned employees to phase', project: updated });
//   } catch (err) {
//     console.error('POST /api/projects/:id/assign-phase error', err);
//     return res.status(500).json({ message: 'Server error', details: err.message });
//   }
// });

// module.exports = router;


// routes/projects.js
const express = require('express');
const axios = require('axios');
const Project = require('../models/Project');
const Employee = require('../models/Employee');

const router = express.Router();

function daysOverlap(aStart, aEnd, bStart, bEnd) {
  try {
    if (!aStart || !aEnd || !bStart || !bEnd) return 0;
    const s = Math.max(aStart.getTime(), bStart.getTime());
    const e = Math.min(aEnd.getTime(), bEnd.getTime());
    if (e <= s) return 0;
    const msPerDay = 1000 * 60 * 60 * 24;
    return Math.ceil((e - s) / msPerDay);
  } catch (e) { return 0; }
}

const config = require('../config');
const SELECTOR_URL = config.SELECTOR_URL;
const CREATE_MISSING_EMPLOYEES = (process.env.CREATE_MISSING_EMPLOYEES === 'true'); // optional behavior

// fallback simple helper to normalize names for matching
const normalizeName = (n) => (n || '').toString().trim().toLowerCase();

// Basic CRUD routes
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('createdBy', 'name email username')
      .lean();
    return res.json({ projects });
  } catch (err) {
    console.error('GET /api/projects error', err);
    return res.status(500).json({ message: 'Failed to list projects' });
  }
});

router.post('/', async (req, res) => {
  try {
    const p = new Project(req.body || {});
    await p.save();
    return res.status(201).json({ project: p });
  } catch (err) {
    console.error('POST /api/projects error', err);
    return res.status(400).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name email username')
      .populate('phases.selectedEmployees.employee', 'employee_name email skill_set capacityHours committedHours availabilityStart availabilityEnd salary employee_role')
      .lean();

    if (!project) return res.status(404).json({ message: 'Project not found' });
    return res.json({ project });
  } catch (err) {
    console.error('GET /api/projects/:id error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

/**
 * POST /api/projects/:id/select-candidates
 * Body: { phaseIndex: number, topN: number }
 * This implementation calls your external selector API (SELECTOR_URL) which returns
 * an array of { phase_name, selected_employees: [{ employee_name, reason }, ...] }
 * We map the returned names to Employee documents, parse fitPercent from "semantic similarity"
 * in reason if present, and return candidates including employee ids when possible.
 */
// Replace the existing POST /:id/select-candidates handler with this robust implementation

router.post('/:id/select-candidates', async (req, res) => {
  try {
    const { phaseIndex = 0, topN = 10 } = req.body || {};
    const project = await Project.findById(req.params.id).lean();
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const phase = project.phases && project.phases[phaseIndex];
    if (!phase) return res.status(400).json({ message: 'Phase not found' });

    // Build selector payload (single phase)
    const selectorPayload = {
      _id: phase._id ? String(phase._id) : (phase.id || phase.name),
      duration: phase.duration || 30,
      name: phase.name || phase.title || 'Phase',
      skills: (phase.skills || []).map(s => ({ skill_name: s.skill_name || s.name || s, team_size: s.team_size || 1 })),
      tech_stack: phase.tech_stack || phase.technologies || []
    };

    // Try call to external selector
    let selectorResp;
    try {
      selectorResp = await axios.post(SELECTOR_URL, selectorPayload, { timeout: 20000 });
    } catch (err) {
      console.error('Selector API call failed:', err.message || err.toString());
      // Continue to fallback below — do not immediately return unless you want hard failure
      selectorResp = null;
    }

    // Normalize selector response to an array of candidate objects { employee_name, reason, ... }
    let rawCandidates = [];
    if (selectorResp && selectorResp.data) {
      const data = selectorResp.data;

      // Case A: selector returns { selected_employees: [...] }
      if (Array.isArray(data.selected_employees)) {
        rawCandidates = data.selected_employees;
      }
      // Case B: selector returns an array of phases: [{ phase_name, selected_employees: [...] }, ...]
      else if (Array.isArray(data) && data.length > 0) {
        const found = data.find(d => (d.phase_name && String(d.phase_name).toLowerCase() === String(phase.name || '').toLowerCase()) || d.phaseIndex === phaseIndex);
        if (found && Array.isArray(found.selected_employees)) rawCandidates = found.selected_employees;
        // fallback to first element if nothing matched
        else if (Array.isArray(data[0].selected_employees)) rawCandidates = data[0].selected_employees;
      }
      // Case C: selector returns object with top-level array (e.g., a direct array)
      else if (Array.isArray(data)) {
        rawCandidates = data;
      }
      // Case D: selector returned a single object representing a candidate array
      else if (Array.isArray(data.selectedEmployees)) {
        rawCandidates = data.selectedEmployees;
      }
    }

    // If selector didn't produce usable output, fallback to local scoring using employees DB
    if (!Array.isArray(rawCandidates) || rawCandidates.length === 0) {
      console.log('Selector returned no candidates or selector failed; using local scoring fallback.');
      const allEmps = await Employee.find().lean();

      // local scoring function (adapt your earlier heuristic)
      const phaseSkills = (phase.skills || []).map(s => (s.skill_name || s.name || s).toString().toLowerCase());
      const phaseTech = (phase.tech_stack || []).map(t => t.toString().toLowerCase());
      const phaseStart = phase.start ? new Date(phase.start) : (project.startDate ? new Date(project.startDate) : null);
      const phaseEnd = phase.end ? new Date(phase.end) : (project.endDate ? new Date(project.endDate) : (project.deadline ? new Date(project.deadline) : null));

      const scored = allEmps.map(emp => {
        const empTokens = new Set();
        // gather tokens from multiple fields
        ['skill_set', 'skill_set_raw', 'skills', 'tech_stack', 'techStack', 'technologies'].forEach(field => {
          const v = emp[field];
          if (!v) return;
          if (Array.isArray(v)) v.forEach(x => x && empTokens.add(String(x).toLowerCase()));
          else if (typeof v === 'string') String(v).split(/[,;|/\\\n]+/).map(t => t.trim()).filter(Boolean).forEach(t => empTokens.add(t.toLowerCase()));
        });
        if (Array.isArray(emp.previous_projects)) emp.previous_projects.forEach(pp => String(pp).split(/\s+/).forEach(tok => empTokens.add(tok.toLowerCase())));
        if (emp.employee_role) empTokens.add(String(emp.employee_role).toLowerCase());

        const skillMatches = phaseSkills.filter(s => empTokens.has(s)).length;
        const techMatches = phaseTech.filter(t => empTokens.has(t)).length;

        const empStart = emp.availabilityStart ? new Date(emp.availabilityStart) : null;
        const empEnd = emp.availabilityEnd ? new Date(emp.availabilityEnd) : null;
        const availOverlap = (phaseStart && phaseEnd && empStart && empEnd) ? daysOverlap(phaseStart, phaseEnd, empStart, empEnd) : 0;

        let projectMatch = 0;
        if (Array.isArray(emp.previous_projects)) {
          emp.previous_projects.forEach(pp => {
            for (const tok of [...phaseSkills, ...phaseTech]) {
              if (pp && pp.toLowerCase().includes(tok)) { projectMatch += 1; break; }
            }
          });
        }

        let roleScore = 0.6;
        const role = (emp.employee_role || '').toLowerCase();
        if (role.includes('full')) roleScore = 1; else if (role.includes('part')) roleScore = 0.6; else if (role.includes('intern')) roleScore = 0.3;
        const salaryScore = emp.salary ? (1 / (emp.salary + 1)) : 1;

        const rawScore = (skillMatches * 5) + (techMatches * 3) + (availOverlap * 0.1) + (projectMatch * 2) + (roleScore * 3) + (salaryScore * 10);

        return {
          employee: emp,
          rawScore,
          reason: `Matched skills:${skillMatches} tech:${techMatches} availDays:${availOverlap} prevHits:${projectMatch}`
        };
      });

      const maxRaw = Math.max(...scored.map(s => s.rawScore), 1);
      rawCandidates = scored.map(s => ({
        employee_name: s.employee.employee_name || s.employee.name || s.employee.email || 'Unknown',
        reason: s.reason,
        score: s.rawScore / maxRaw // normalized 0..1 we later convert to percent
      }));
    }

    // Normalize rawCandidates -> candidate objects with id/name/fitPercent, email, role, availableHours
    const assignedEmployeeIds = new Set();
    for (const ph of project.phases || []) {
      for (const sel of ph.selectedEmployees || []) {
        if (sel.employee) assignedEmployeeIds.add(String(sel.employee));
      }
    }

    const candidates = [];
    for (const rc of rawCandidates.slice(0, topN)) {
      const candidateName = rc.employee_name || rc.name || rc.employee || '';
      const reason = rc.reason || rc.explanation || '';

      // if the selector included percentage-like similarity in reason (e.g., "Semantic similarity: 0.80"), extract it
      let fitPercent = null;
      if (typeof rc.fitPercent === 'number') fitPercent = rc.fitPercent;
      else if (typeof rc.percentage_fit === 'number') fitPercent = rc.percentage_fit;
      else if (rc.score !== undefined) {
        // numeric fraction 0..1 or raw score; if fraction -> percent
        const f = parseFloat(rc.score);
        if (!Number.isNaN(f)) fitPercent = Math.round((f > 1 ? f : f) * 100);
      } else {
        const nums = (reason || '').match(/([0-9]*\.?[0-9]+)/g);
        if (Array.isArray(nums) && nums.length > 0) {
          const maybe = parseFloat(nums[0]);
          if (!Number.isNaN(maybe)) fitPercent = Math.round((maybe > 1 ? maybe : maybe) * 100);
        }
      }
      if (fitPercent === null) fitPercent = 50; // reasonable default

      // lookup employee doc by exact name
      let emp = null;
      if (candidateName) {
        const exactRegex = new RegExp(`^${candidateName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
        emp = await Employee.findOne({ employee_name: exactRegex }).lean();
        if (!emp) {
          // looser contains match (first 2 name parts)
          const tokens = candidateName.split(' ').slice(0, 2).filter(Boolean).join(' ');
          if (tokens) {
            emp = await Employee.findOne({ employee_name: { $regex: tokens, $options: 'i' } }).lean();
          }
        }
      }

      // if employee already assigned to some phase in this project, skip candidate
      if (emp && assignedEmployeeIds.has(String(emp._id))) continue;

      // optionally create missing employee
      let created = false;
      if (!emp && CREATE_MISSING_EMPLOYEES && candidateName) {
        const newE = new Employee({ employee_name: candidateName, skill_set: [], capacityHours: 40, committedHours: 0 });
        await newE.save();
        emp = newE.toObject();
        created = true;
      }

      candidates.push({
        id: emp ? String(emp._id) : null,
        name: candidateName || (emp ? emp.employee_name : 'Unknown'),
        email: emp ? emp.email : undefined,
        role: emp ? emp.employee_role : undefined,
        skill_set: emp ? (emp.skill_set || []) : [],
        availableHours: emp ? Math.max(0, (emp.capacityHours || 40) - (emp.committedHours || 0)) : null,
        reason,
        fitPercent,
        created
      });
    }

    // sort and slice
    candidates.sort((a,b) => (b.fitPercent || 0) - (a.fitPercent || 0));
    return res.json({ candidates: candidates.slice(0, topN), phaseIndex, phaseName: phase.name });

  } catch (err) {
    console.error('POST /api/projects/:id/select-candidates error', err);
    return res.status(500).json({ message: 'Server error', details: err.message || err.toString() });
  }
});


/**
 * assign-phase
 * Body: { phaseIndex: number, employeeIds: [ObjectId], hoursPerWeek: number }
 * Append selected employees to phase.selectedEmployees if no conflict, else return 400 with message.
 */
router.post('/:id/assign-phase', async (req, res) => {
  try {
    const { phaseIndex = 0, employeeIds = [], hoursPerWeek = 20 } = req.body || {};
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (!Array.isArray(employeeIds) || employeeIds.length === 0) {
      return res.status(400).json({ message: 'employeeIds required' });
    }

    const phase = project.phases && project.phases[phaseIndex];
    if (!phase) return res.status(400).json({ message: 'Phase not found' });

    // Phase window
    const pStart = phase.start ? new Date(phase.start) : (project.startDate ? new Date(project.startDate) : null);
    const pEnd = phase.end ? new Date(phase.end) : (project.endDate ? new Date(project.endDate) : (project.deadline ? new Date(project.deadline) : null));

    // Check for conflicts for each requested employee
    const employees = await Employee.find({ _id: { $in: employeeIds } }).lean();
    const conflicts = [];

    for (const emp of employees) {
      // check across the same project's phases if this employee is already assigned to a different phase
      for (let i = 0; i < (project.phases || []).length; i++) {
        if (i === phaseIndex) continue;
        const otherPhase = project.phases[i];
        const selected = (otherPhase.selectedEmployees || []).some(sel => {
          const idStr = String(sel.employee || sel.employeeId || sel.employeeId);
          return idStr === String(emp._id);
        });
        if (selected) {
          // check overlap
          const oStart = otherPhase.start ? new Date(otherPhase.start) : null;
          const oEnd = otherPhase.end ? new Date(otherPhase.end) : null;
          const overlapDays = (pStart && pEnd && oStart && oEnd) ? daysOverlap(pStart, pEnd, oStart, oEnd) : 0;
          if (overlapDays > 0) {
            conflicts.push(`Employee ${emp.employee_name || emp.name} is already assigned to phase "${otherPhase.name}" (overlap ${overlapDays} days)`);
          }
        }
      }

      // check employee capacity versus committedHours
      const availHours = Math.max(0, (emp.capacityHours || 40) - (emp.committedHours || 0));
      if (hoursPerWeek > availHours) {
        conflicts.push(`Employee ${emp.employee_name || emp.name} has insufficient availability: needs ${hoursPerWeek} hrs/wk but only ${availHours} free`);
      }
    }

    if (conflicts.length > 0) {
      return res.status(400).json({ message: 'Conflicts detected', conflicts });
    }

    // compute selected entries
    const selectedEntries = (await Promise.all(employees.map(async (emp) => {
      // compute a matchScore heuristically (optional) - put raw integer
      const matchScore = Math.round((emp.matchScore || 0));
      return {
        employee: emp._id,
        employeeName: emp.employee_name || emp.name || '',
        matchScore,
        reason: `Assigned via UI`,
        hoursPerWeek
      };
    }))) || [];

    // Append (or replace, choose append)
    project.phases[phaseIndex].selectedEmployees = project.phases[phaseIndex].selectedEmployees.concat(selectedEntries);

    // update project's assigned flag
    project.assigned = true;
    await project.save();

    // Optionally update employee.committedHours (we'll increment committedHours by hoursPerWeek)
    // update employees in DB: increment committedHours
    await Promise.all(employees.map(emp => {
      const add = Number(hoursPerWeek) || 0;
      return Employee.findByIdAndUpdate(emp._id, { $inc: { committedHours: add } }).exec();
    }));

    // return updated project populated
    const updated = await Project.findById(req.params.id)
      .populate('phases.selectedEmployees.employee', 'employee_name email skill_set capacityHours committedHours availabilityStart availabilityEnd salary employee_role')
      .lean();

    return res.json({ message: 'Assigned employees to phase', project: updated });
  } catch (err) {
    console.error('POST /api/projects/:id/assign-phase error', err);
    return res.status(500).json({ message: 'Server error', details: err.message || err.toString() });
  }
});

module.exports = router;
