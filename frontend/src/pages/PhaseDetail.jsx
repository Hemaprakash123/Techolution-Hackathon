import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';

export default function PhaseDetail() {
  const { projectId, phaseId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [phase, setPhase] = useState(null);
  const [matchedEmployees, setMatchedEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [error, setError] = useState('');
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);

  useEffect(() => {
    if (!projectId || !phaseId) {
      setError('Missing project or phase ID');
      setLoading(false);
      return;
    }

    async function fetchData() {
      try {
        setLoading(true);
        const res = await API.get(`/projects/${projectId}`);
        const projectData = res.data.project || res.data;
        setProject(projectData);
        
        // Find the specific phase
        const phaseData = projectData.phases?.find(p => p._id === phaseId || p.id === phaseId);
        if (!phaseData) {
          setError('Phase not found');
          return;
        }
        setPhase(phaseData);
        
        // Load already assigned employees
        if (phaseData.selectedEmployees) {
          setSelectedEmployees(phaseData.selectedEmployees);
        }
      } catch (err) {
        console.error('Error loading data:', err);
        setError(err?.response?.data?.message || err.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [projectId, phaseId]);

  const handleSelectEmployees = async () => {
    if (!phase) return;

    try {
      setLoadingEmployees(true);
      
      // First, test if FastAPI service is running
      console.log('Testing FastAPI service connection...');
      try {
        const healthResponse = await fetch('http://127.0.0.1:8000/health', {
          // Add timeout to prevent hanging
          signal: AbortSignal.timeout(5000)
        });
        
        if (!healthResponse.ok) {
          throw new Error('FastAPI service is not running properly');
        }
        console.log('FastAPI service is running');
      } catch (healthError) {
        console.error('Health check failed:', healthError);
        throw new Error('FastAPI service is not running. Please start it with: python start_fastapi_service.py');
      }
      
      // Prepare phase data for the FastAPI endpoint in the required format
      const phaseData = {
        _id: parseInt(phase._id) || parseInt(phase.id) || 1,
        duration: phase.duration || 90, // Default 90 days
        name: phase.name,
        skills: phase.skills?.map(s => ({
          skill_name: s.skill_name || s,
          team_size: s.team_size || 1
        })) || [],
        tech_stack: phase.tech_stack || []
      };

      console.log('Sending phase data:', phaseData);

      // Call FastAPI endpoint
      const response = await fetch('http://127.0.0.1:8000/analyze_phase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(phaseData)
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Response error:', errorText);
        throw new Error(`Failed to fetch matched employees: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('Received data:', data);
      setMatchedEmployees(data.selected_employees || []);
      setShowEmployeeModal(true);
    } catch (err) {
      console.error('Error fetching matched employees:', err);
      alert('Failed to fetch matched employees: ' + err.message);
    } finally {
      setLoadingEmployees(false);
    }
  };

  const handleAssignEmployee = async (employee) => {
    try {
      // Call FastAPI endpoint to assign employee
      const response = await fetch('http://127.0.0.1:8000/assign_employee', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phase_id: phase._id || phase.id,
          employee_name: employee.employee_name,
          role: employee.role,
          hours_per_week: 20
        })
      });

      if (!response.ok) {
        throw new Error('Failed to assign employee');
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message);
      }

      // Add to selected employees
      const newAssignment = {
        employee: employee.employee_name,
        employeeName: employee.employee_name,
        role: employee.role,
        percentage_fit: employee.percentage_fit,
        hoursPerWeek: 20,
        assignedAt: new Date().toISOString()
      };

      setSelectedEmployees(prev => [...prev, newAssignment]);
      
      // Remove from matched employees
      setMatchedEmployees(prev => prev.filter(emp => emp.employee_name !== employee.employee_name));
      
      alert(`Employee ${employee.employee_name} assigned successfully!`);
    } catch (err) {
      console.error('Error assigning employee:', err);
      alert('Failed to assign employee: ' + err.message);
    }
  };

  const handleCompletePhase = async () => {
    if (selectedEmployees.length === 0) {
      alert('Please assign at least one employee before completing the phase');
      return;
    }

    if (!confirm('Are you sure you want to mark this phase as completed?')) {
      return;
    }

    try {
      // Call FastAPI endpoint to complete phase
      const response = await fetch('http://127.0.0.1:8000/complete_phase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phase_id: phase._id || phase.id,
          assigned_employees: selectedEmployees
        })
      });

      if (!response.ok) {
        throw new Error('Failed to complete phase');
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message);
      }

      // Update phase status
      setPhase(prev => ({ ...prev, completed: true }));
      alert('Phase marked as completed successfully!');
      
      // Navigate back to phases page
      navigate(`/projects/${projectId}/phases`);
    } catch (err) {
      console.error('Error completing phase:', err);
      alert('Failed to complete phase: ' + err.message);
    }
  };

  const getStatusColor = (completed) => {
    return completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
  };

  const getStatusText = (completed) => {
    return completed ? 'Completed' : 'In Progress';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading phase details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-lg font-medium">{error}</div>
          <button
            onClick={() => navigate(`/projects/${projectId}/phases`)}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Back to Phases
          </button>
        </div>
      </div>
    );
  }

  if (!phase) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600">Phase not found</div>
          <button
            onClick={() => navigate(`/projects/${projectId}/phases`)}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Back to Phases
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-5 sm:px-8 sm:py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{phase.name}</h1>
                <p className="mt-1 text-sm text-gray-600">Project: {project?.name}</p>
                <div className="mt-2 flex items-center space-x-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(phase.completed)}`}>
                    {getStatusText(phase.completed)}
                  </span>
                  <span className="text-sm text-gray-500">
                    {phase.start ? new Date(phase.start).toLocaleDateString() : 'TBD'} - {' '}
                    {phase.end ? new Date(phase.end).toLocaleDateString() : 'TBD'}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate(`/projects/${projectId}/phases`)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Back to Phases
                </button>
                {!phase.completed && (
                  <button
                    onClick={handleCompletePhase}
                    className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700"
                  >
                    Complete Phase
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Phase Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Phase Details</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700">Description</h4>
                  <p className="text-sm text-gray-600 mt-1">{phase.description || 'No description provided'}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Required Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {phase.skills && phase.skills.length > 0 ? (
                      phase.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {skill.skill_name || skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">No skills specified</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Team Size</h4>
                    <p className="text-sm text-gray-600">{phase.teamSize || 1} members</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Assigned</h4>
                    <p className="text-sm text-gray-600">{selectedEmployees.length} employees</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Assigned Employees */}
            <div className="bg-white p-6 rounded shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Assigned Team</h3>
              {selectedEmployees.length > 0 ? (
                <div className="space-y-3">
                  {selectedEmployees.map((emp, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{emp.employeeName}</div>
                        <div className="text-xs text-gray-500">{emp.role} • {emp.hoursPerWeek} hrs/week</div>
                        <div className="text-xs text-gray-500">Fit: {emp.percentage_fit}%</div>
                      </div>
                      <div className="text-xs text-gray-500">
                        Assigned: {new Date(emp.assignedAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-500">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No employees assigned</h3>
                    <p className="mt-1 text-sm text-gray-500">Click "Select Employees" to find and assign team members.</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions Sidebar */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={handleSelectEmployees}
                  disabled={loadingEmployees || phase.completed}
                  className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {loadingEmployees ? 'Loading...' : 'Select Employees'}
                </button>
                
                <button
                  onClick={() => setShowEmployeeModal(true)}
                  disabled={matchedEmployees.length === 0}
                  className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                  View Matched Employees ({matchedEmployees.length})
                </button>
              </div>
            </div>

            <div className="bg-white p-6 rounded shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Phase Status</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Status</span>
                  <span className={`text-sm font-medium ${phase.completed ? 'text-green-600' : 'text-yellow-600'}`}>
                    {getStatusText(phase.completed)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Progress</span>
                  <span className="text-sm font-medium">
                    {selectedEmployees.length} / {phase.teamSize || 1} assigned
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Employee Selection Modal */}
        {showEmployeeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg w-full max-w-4xl max-h-[80vh] overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Matched Employees</h3>
                  <button
                    onClick={() => setShowEmployeeModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="px-6 py-4 max-h-96 overflow-y-auto">
                {matchedEmployees.length > 0 ? (
                  <div className="space-y-3">
                    {matchedEmployees.map((employee, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div>
                              <h4 className="text-sm font-medium text-gray-900">{employee.employee_name}</h4>
                              <p className="text-xs text-gray-500">{employee.role} • Salary: ${employee.salary?.toLocaleString() || 'N/A'}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                {employee.percentage_fit}% match
                              </span>
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {employee.availability_pct * 100}% available
                              </span>
                            </div>
                          </div>
                          <div className="mt-2">
                            <div className="flex flex-wrap gap-1">
                              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-purple-100 text-purple-800">
                                Tech Matches: {employee.tech_match_count}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAssignEmployee(employee)}
                          className="ml-4 px-3 py-1 bg-indigo-600 text-white rounded text-sm font-medium hover:bg-indigo-700"
                        >
                          Assign
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-gray-500">
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No employees found</h3>
                      <p className="mt-1 text-sm text-gray-500">Try adjusting the phase requirements or check back later.</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="px-6 py-4 border-t border-gray-200">
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowEmployeeModal(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}