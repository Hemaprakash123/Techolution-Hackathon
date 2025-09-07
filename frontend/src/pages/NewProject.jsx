// src/pages/NewProject.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PdfUploader from '../components/PdfUploader';

const NewProject = () => {
  const navigate = useNavigate();
  const [analysisData, setAnalysisData] = useState(null);

  const handleAnalysisResult = (data) => {
    console.log('AI Analysis payload (from /api/analyze-and-save):', data);
    setAnalysisData(data);

    // Optionally auto-redirect to the newly created project detail (recommended)
    // data.project should be the saved project object returned by the backend
    const createdProject = data?.project;
    if (createdProject && (createdProject._id || createdProject.id)) {
      const id = createdProject._id || createdProject.id;
      // small delay so user sees the analysis printed
      setTimeout(() => navigate(`/projects/${id}`), 600);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-lg font-medium mb-4">Upload PDF to analyze & create project</h2>
          <PdfUploader onResult={handleAnalysisResult} />
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h2 className="text-lg font-medium mb-4">AI PDF analysis</h2>
          <div>
            {!analysisData ? (
              <div className="text-sm text-gray-500">No analysis yet — upload a PDF on the left.</div>
            ) : (
              <pre style={{ maxHeight: 600, overflow: 'auto', background: '#f7f7f7', padding: 12 }}>
                {JSON.stringify(analysisData, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewProject;
