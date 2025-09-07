import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import CandidateModal from '../components/CandidateModal';
import AICopilotButton from '../components/AICopilotButton';
import ChatBox from '../components/ChatBox';

export default function ProjectDetail() {
  const { projectId, id } = useParams();
  const resolvedId = projectId || id || (window.location.pathname.match(/([0-9a-fA-F]{24})$/) || [null, null])[1];
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [candidateModalOpen, setCandidateModalOpen] = useState(false);
  const [candidatePhaseIndex, setCandidatePhaseIndex] = useState(null);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    if (!resolvedId) {
      setError('Missing project id in URL');
      setLoading(false);
      return;
    }

    async function fetchProject() {
      try {
        setLoading(true);
        const res = await API.get(`/projects/${resolvedId}`);
        const p = res.data.project || res.data;
        setProject(p);
      } catch (err) {
        console.error('Error loading project:', err);
        setError(err?.response?.data?.message || err.message || 'Failed to load project');
      } finally {
        setLoading(false);
      }
    }

    fetchProject();
  }, [resolvedId]);

  const openCandidatesForPhase = async (phaseIndex) => {
    try {
      setCandidatePhaseIndex(phaseIndex);
      setCandidateModalOpen(true);
      setCandidates([]);
      const res = await API.post(`/projects/${resolvedId}/select-candidates`, { phaseIndex, topN: 20 });
      setCandidates(res.data.candidates || []);
    } catch (err) {
      console.error('Error fetching candidates:', err);
      setCandidates([]);
      alert('Failed to fetch candidates');
    }
  };

  const assignSingleCandidate = async (employeeId) => {
    if (!candidatePhaseIndex && candidatePhaseIndex !== 0) {
      alert('Phase index missing');
      return;
    }
    try {
      const res = await API.post(`/projects/${resolvedId}/assign-phase`, {
        phaseIndex: candidatePhaseIndex,
        employeeIds: [employeeId],
        hoursPerWeek: 20
      });
      // update project state with returned project
      const updatedProject = res.data.project || res.data;
      setProject(updatedProject);
      setCandidateModalOpen(false);
      alert('Assigned successfully');
    } catch (err) {
      console.error('Assign error', err);
      const data = err?.response?.data;
      if (data && data.conflicts) {
        alert('Conflicts: \n' + data.conflicts.join('\n'));
        return;
      }
      alert('Failed to assign: ' + (data?.message || err.message));
    }
  };

  const autoAssignAllTop = async () => {
    if (!project?.phases) return;
    try {
      for (let i = 0; i < project.phases.length; i++) {
        const sel = await API.post(`/projects/${resolvedId}/select-candidates`, { phaseIndex: i, topN: 1 });
        const cand = (sel.data.candidates || [])[0];
        if (cand) {
          await API.post(`/projects/${resolvedId}/assign-phase`, {
            phaseIndex: i,
            employeeIds: [cand.id],
            hoursPerWeek: 20
          });
        }
      }
      const fresh = await API.get(`/projects/${resolvedId}`);
      setProject(fresh.data.project || fresh.data);
      alert('Auto-assign finished');
    } catch (err) {
      console.error('Auto assign error', err);
      alert('Auto assign failed: ' + (err?.response?.data?.message || err.message));
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;
  if (!project) return <div className="min-h-screen flex items-center justify-center">No project found</div>;

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white p-4 rounded shadow mb-6 flex justify-between">
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <div className="text-xs text-gray-500">ID: {project._id}</div>
          </div>
          <div className="flex items-center gap-3">
            <AICopilotButton onToggle={() => setShowChat(s => !s)} />
            <button 
              onClick={() => navigate(`/projects/${resolvedId}/phases`)} 
              className="px-3 py-1 bg-indigo-600 text-white rounded"
            >
              View Phases
            </button>
            <button onClick={() => navigate('/home')} className="px-3 py-1 border rounded">Back</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-medium">Overview</h3>
              <p className="text-sm text-gray-700">{project.description}</p>
            </div>

            <div className="bg-white p-4 rounded shadow">
              <h3 className="font-medium">Phases</h3>
              <div className="space-y-3 mt-3">
                {project.phases && project.phases.length > 0 ? project.phases.map((ph, idx) => (
                  <div key={ph._id} className="border rounded p-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-medium">{ph.name}</div>
                        <div className="text-xs text-gray-500">Skills: {(ph.skills || []).map(s => s.skill_name).join(', ')}</div>
                        <div className="text-xs text-gray-500">{ph.start ? `Start: ${new Date(ph.start).toLocaleDateString()}` : ''} {ph.end ? ` • End: ${new Date(ph.end).toLocaleDateString()}` : ''}</div>
                      </div>
                      <div className="flex flex-col gap-2">
                        {/* <button onClick={() => openCandidatesForPhase(idx)} className="px-3 py-1 border rounded text-sm">Select</button> */}
                        {/* <button onClick={() => {
                          // toggle view of assigned employees inline (no-op for now)
                        }} className="px-3 py-1 bg-indigo-600 text-white rounded text-sm">View Assigned</button> */}
                      </div>
                    </div>

                    {/* assigned employees inline */}
                    {ph.selectedEmployees && ph.selectedEmployees.length > 0 && (
                      <div className="mt-3 grid gap-2">
                        {ph.selectedEmployees.map((sel, sidx) => (
                          <div key={sidx} className="flex items-center justify-between border px-2 py-2 rounded">
                            <div>
                              <div className="font-medium">{sel.employeeName}</div>
                              <div className="text-xs text-gray-500">Fit: {sel.matchScore}% • {sel.reason}</div>
                            </div>
                            <div className="text-xs text-gray-500">hrs/wk: {sel.hoursPerWeek}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )) : <div className="text-sm text-gray-500">No phases.</div>}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="bg-white p-4 rounded shadow">
              <h4 className="font-medium">Insights</h4>
              <div className="text-sm text-gray-700 mt-2">
                <div><strong>Skills:</strong> {(project.aiAnalysis?.skillsRequired || []).join(', ') || '—'}</div>
                <div className="mt-2"><strong>Team size (AI):</strong> {project.aiAnalysis?.teamSize ?? '—'}</div>
              </div>
            </div>

            <div className="bg-white p-4 rounded shadow">
              <h4 className="font-medium">Quick Actions</h4>
              <div className="space-y-2 mt-3">
                <button onClick={autoAssignAllTop} className="w-full px-3 py-2 bg-indigo-600 text-white rounded">Auto assign top</button>
                <button onClick={async () => {
                  const fresh = await API.get(`/projects/${resolvedId}`);
                  setProject(fresh.data.project || fresh.data);
                }} className="w-full px-3 py-2 border rounded">Refresh</button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <CandidateModal
        open={candidateModalOpen}
        onClose={() => setCandidateModalOpen(false)}
        candidates={candidates}
        onAssign={(empId) => assignSingleCandidate(empId)}
        phaseIndex={candidatePhaseIndex}
        project={project}
      />

      <ChatBox isVisible={showChat} onClose={() => setShowChat(false)} onUserMessage={(m) => {
        const text = (m && m.text) ? m.text : m;
        if (text && text.toLowerCase().includes('re-run')) {
          // example: re-run matching for phase 0
          openCandidatesForPhase(0);
          return { acknowledged: true, action: 're-running' };
        }
        return { acknowledged: false };
      }} />
    </div>
  );
}

