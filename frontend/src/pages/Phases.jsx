import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';

export default function Phases() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!projectId) {
      setError('Missing project ID');
      setLoading(false);
      return;
    }

    async function fetchProject() {
      try {
        setLoading(true);
        const res = await API.get(`/projects/${projectId}`);
        const projectData = res.data.project || res.data;
        setProject(projectData);
      } catch (err) {
        console.error('Error loading project:', err);
        setError(err?.response?.data?.message || err.message || 'Failed to load project');
      } finally {
        setLoading(false);
      }
    }

    fetchProject();
  }, [projectId]);

  const handlePhaseClick = (phaseId) => {
    navigate(`/projects/${projectId}/phases/${phaseId}`);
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
          <p className="mt-4 text-gray-600">Loading phases...</p>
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
            onClick={() => navigate('/home')}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600">No project found</div>
          <button
            onClick={() => navigate('/home')}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Back to Home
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
                <h1 className="text-2xl font-bold text-gray-900">{project.name} - Phases</h1>
                <p className="mt-1 text-sm text-gray-600">Project ID: {project._id}</p>
                <p className="mt-1 text-sm text-gray-500">{project.description}</p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate('/home')}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Back to Home
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Phases Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {project.phases && project.phases.length > 0 ? (
            project.phases.map((phase, index) => (
              <div
                key={phase._id || index}
                className="bg-white rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handlePhaseClick(phase._id || index)}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{phase.name}</h3>
                      <p className="text-sm text-gray-500">Phase {index + 1}</p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(phase.completed)}`}>
                      {getStatusText(phase.completed)}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Required Skills</h4>
                      <div className="flex flex-wrap gap-1">
                        {phase.skills && phase.skills.length > 0 ? (
                          phase.skills.slice(0, 4).map((skill, skillIndex) => (
                            <span
                              key={skillIndex}
                              className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {skill.skill_name || skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-500">No skills specified</span>
                        )}
                        {phase.skills && phase.skills.length > 4 && (
                          <span className="text-xs text-gray-500">+{phase.skills.length - 4} more</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-1">Duration</h4>
                      <p className="text-sm text-gray-600">
                        {phase.start ? new Date(phase.start).toLocaleDateString() : 'TBD'} - {' '}
                        {phase.end ? new Date(phase.end).toLocaleDateString() : 'TBD'}
                      </p>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-1">Assigned Team</h4>
                      <p className="text-sm text-gray-600">
                        {phase.selectedEmployees ? phase.selectedEmployees.length : 0} employees assigned
                      </p>
                    </div>

                    {phase.description && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Description</h4>
                        <p className="text-sm text-gray-600 line-clamp-2">{phase.description}</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Click to view details</span>
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <div className="text-gray-500">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No phases found</h3>
                <p className="mt-1 text-sm text-gray-500">This project doesn't have any phases defined yet.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
