// src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { getUser, logout } from '../utils/auth';
import { useNavigate, NavLink } from 'react-router-dom';
import NewProjectButton from '../components/NewProjectButton';
import ProjectList from '../components/ProjectList';
import API from '../utils/api';
import ChatBox from '../components/ChatBox'; // KEEP if you plan to reuse ChatBox elsewhere; otherwise you can remove this import

export default function Home() {
  const user = getUser();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Single, canonical handler for newly created projects
  const onProjectCreated = (newProject) => {
    const normalized = { ...newProject, id: newProject.id || newProject._id || null };
    setProjects(prev => [normalized, ...prev]);
  };

  const handleProjectUpdate = (projectId, updates) => {
    setProjects(prev => prev.map(project => {
      const pid = project.id || project._id;
      return (pid === projectId) ? { ...project, ...updates } : project;
    }));
  };

  // Fetch projects from API on mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const response = await API.get('/projects');
        // Accept multiple response shapes
        let list = [];
        if (Array.isArray(response.data)) list = response.data;
        else if (Array.isArray(response.data.projects)) list = response.data.projects;
        else if (Array.isArray(response.data.data)) list = response.data.data;
        else list = [];

        list = list.map(p => ({ ...p, id: p.id || p._id || null }));
        setProjects(list);
      } catch (error) {
        console.error('Error fetching projects:', error);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="md:flex">
        {/* Sidebar */}
        <aside className="fixed inset-y-0 left-0 z-20 w-64 bg-white border-r border-gray-200 shadow-sm transform -translate-x-full md:translate-x-0 transition-transform duration-200 ease-in-out"
               aria-label="Sidebar"
               style={{ transform: mobileOpen ? 'translateX(0)' : undefined }}>
          <div className="h-full flex flex-col">
            <div className="px-6 py-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Account</h2>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="md:hidden inline-flex items-center justify-center p-1 rounded-md text-gray-500 hover:text-gray-700 focus:outline-none"
                  aria-label="Close sidebar"
                >
                  ✕
                </button>
              </div>
              <p className="mt-2 text-sm text-gray-500">{user?.name || 'User'}</p>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${
                    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-50'
                  }`
                }
              >
                <span className="w-5 text-center">👤</span>
                <span>Profile</span>
              </NavLink>

              <NavLink
                to="/settings"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium ${
                    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-700 hover:bg-gray-50'
                  }`
                }
              >
                <span className="w-5 text-center">⚙️</span>
                <span>Settings</span>
              </NavLink>

              <button
                onClick={handleLogout}
                className="w-full text-left flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <span className="w-5 text-center">⇦</span>
                <span>Logout</span>
              </button>
            </nav>

            <div className="px-4 py-4 border-t border-gray-100 text-xs text-gray-500">
              <div>Role: <span className="text-gray-700 ml-1">{user?.role || 'manager'}</span></div>
              <div className="mt-1">Email: <span className="text-gray-700 ml-1">{user?.email || '—'}</span></div>
            </div>
          </div>
        </aside>

        {/* Main content area */}
        <div className="flex-1 md:pl-64">
          {/* Top bar for mobile */}
          <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-4 md:hidden flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:bg-gray-100 focus:outline-none"
                aria-label="Open sidebar"
              >
                ☰
              </button>
              <h1 className="text-lg font-semibold text-gray-900">Welcome</h1>
            </div>
            <div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>

          {/* Page content */}
          <div className="py-6 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              {/* Header with buttons */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                      Welcome back, {user?.name || 'User'}!
                    </h1>
                    <p className="mt-1 text-sm text-gray-600">
                      Manage your projects and collaborate with AI assistance
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <NewProjectButton onCreated={onProjectCreated} />
                    <button
                      onClick={handleLogout}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      Logout
                    </button>
                  </div>
                </div>

                {/* Stats Cards (omitted for brevity) */}
              </div>

              {/* Projects Section */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h2 className="text-lg font-medium text-gray-900 mb-4">Your Projects</h2>
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                      <span className="ml-2 text-gray-600">Loading projects...</span>
                    </div>
                  ) : (
                    <ProjectList 
                      projects={projects} 
                      onProjectUpdate={handleProjectUpdate}
                    />
                  )}
                </div>
              </div>
            </div>
          </div> {/* end page content */}
        </div>
      </div>
    </div>
  );
}
