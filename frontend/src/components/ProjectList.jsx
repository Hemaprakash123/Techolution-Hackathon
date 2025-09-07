import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

const ProjectList = ({ projects, onProjectUpdate }) => {
  const [filter, setFilter] = useState('all'); // all, assigned, unassigned

  const filteredProjects = projects.filter(project => {
    if (filter === 'assigned') return project.assigned;
    if (filter === 'unassigned') return !project.assigned;
    return true;
  });

  const navigate = useNavigate();

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'on-hold': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const toggleAssignment = (projectId) => {
    if (onProjectUpdate) {
      onProjectUpdate(
        projectId,
        { assigned: !projects.find(p => (p.id || p._id) === projectId)?.assigned }
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Filter Buttons */}
      <div className="flex space-x-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1 text-sm font-medium rounded-md ${filter === 'all'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
        >
          All ({projects.length})
        </button>
        <button
          onClick={() => setFilter('assigned')}
          className={`px-3 py-1 text-sm font-medium rounded-md ${filter === 'assigned'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
        >
          Assigned ({projects.filter(p => p.assigned).length})
        </button>
        <button
          onClick={() => setFilter('unassigned')}
          className={`px-3 py-1 text-sm font-medium rounded-md ${filter === 'unassigned'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
        >
          Unassigned ({projects.filter(p => !p.assigned).length})
        </button>
      </div>

      {/* Projects List */}
      <div className="space-y-3">
        {filteredProjects.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="mt-2">No projects found</p>
          </div>
        ) : (
          filteredProjects.map((project) => {
            const id = project.id || project._id;

            return (
              <div
                key={id}
                to={`/projects/${id}`}
                className="block bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">{project.name}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(project.priority)}`}>
                        {project.priority}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                        {project.status}
                      </span>
                    </div>

                    {project.description && (
                      <p className="text-sm text-gray-600 mb-3">{project.description}</p>
                    )}

                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>Created: {new Date(project.createdAt).toLocaleDateString()}</span>
                      <span className={`flex items-center ${project.assigned ? 'text-green-600' : 'text-orange-600'}`}>
                        <div className={`w-2 h-2 rounded-full mr-1 ${project.assigned ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                        {project.assigned ? 'Assigned' : 'Unassigned'}
                      </span>
                    </div>
                  </div>

                  {/* Prevent assignment toggle button from triggering link navigation */}
                  <div
                    className="flex items-center space-x-2 ml-4"
                    onClick={(e) => e.preventDefault()} // stops link navigation when clicking inside
                  >
                    <button
                      onClick={() => toggleAssignment(id)}
                      className={`px-3 py-1 text-xs font-medium rounded-md ${project.assigned
                          ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                    >
                      {project.assigned ? 'Unassign' : 'Assign'}
                    </button>

                    <button className="text-gray-400 hover:text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                      </svg>
                    </button>
                  </div>
                </div>

              </div>

            );
          })
        )}
      </div>
    </div>
  );
};

export default ProjectList;
