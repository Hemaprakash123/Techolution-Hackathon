import React from 'react';
import { useNavigate } from 'react-router-dom';

const NewProjectButton = ({ onCreated }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate('/newproject');
  };

  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
    >
      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
      New Project
    </button>
  );
};

export default NewProjectButton;
