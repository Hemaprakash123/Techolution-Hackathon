import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Home from './pages/Home';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NewProject from './pages/NewProject';
import ProjectDetail from './pages/ProjectDetail';
import Phases from './pages/Phases';
import PhaseDetail from './pages/PhaseDetail';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/signup" />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot" element={<ForgotPassword />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route path="/home" element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        } />
        <Route path="/newproject" element={
          <PrivateRoute>
            <NewProject />
          </PrivateRoute>
        } />
        <Route path="/projects/:projectId" element={
          <PrivateRoute>
            <ProjectDetail />
          </PrivateRoute>
        } />
        <Route path="/projects/:projectId/phases" element={
          <PrivateRoute>
            <Phases />
          </PrivateRoute>
        } />
        <Route path="/projects/:projectId/phases/:phaseId" element={
          <PrivateRoute>
            <PhaseDetail />
          </PrivateRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
