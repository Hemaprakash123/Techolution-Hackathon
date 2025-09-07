// src/components/CandidateModal.jsx
import React, { useState, useEffect } from 'react';

export default function CandidateModal({ open, onClose, candidates = [], onAssign, phaseIndex, project }) {
  const [selected, setSelected] = useState(new Set());

  useEffect(() => {
    if (!open) setSelected(new Set());
  }, [open]);

  if (!open) return null;

  // helper to know if employee is already assigned to another overlapping phase
  const isAssignedElsewhere = (candidate) => {
    if (!project || !project.phases) return false;
    const candId = String(candidate.id || candidate._id);
    for (let i = 0; i < project.phases.length; i++) {
      if (i === phaseIndex) continue;
      const ph = project.phases[i];
      if (!ph.selectedEmployees) continue;
      for (const sel of ph.selectedEmployees) {
        const selId = String(sel.employee || sel.employeeId || sel._id || '');
        if (selId === candId) return true;
      }
    }
    return false;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white w-full max-w-2xl rounded shadow p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-medium">Candidates</h3>
          <div>
            <button onClick={onClose} className="text-gray-600">Close</button>
          </div>
        </div>

        <div className="max-h-80 overflow-auto space-y-2">
          {candidates.length === 0 ? (
            <div className="text-sm text-gray-500">No candidates found.</div>
          ) : candidates.map((c, idx) => {
            const conflict = isAssignedElsewhere(c);
            return (
              <div key={c.id || c._id || idx} className="border rounded p-3 flex items-start justify-between">
                <div>
                  <div className="text-sm font-medium">{c.name}</div>
                  <div className="text-xs text-gray-500">{c.role || ''} • Fit: {c.fitPercent ?? c.fit ?? '—'}%</div>
                  <div className="text-xs text-gray-500 mt-1">{c.reason?.slice(0, 120)}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={() => onAssign(c.id || c._id || c)}
                    disabled={conflict}
                    className={`px-3 py-1 rounded text-sm ${conflict ? 'bg-gray-200 text-gray-600 cursor-not-allowed' : 'bg-indigo-600 text-white'}`}
                  >
                    {conflict ? 'Assigned elsewhere' : 'Assign'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
