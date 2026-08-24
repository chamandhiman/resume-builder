import React from 'react';
import { FileText } from 'lucide-react';

interface Props {
  onCreateNew: () => void;
  onNavigateMyResumes: () => void;
}

const DownloadEmptyState: React.FC<Props> = ({ onCreateNew, onNavigateMyResumes }) => {
  return (
    <div className="dashboard-empty">
      <div className="dashboard-empty-icon">
        <FileText size={32} />
      </div>
      <p className="dashboard-empty-title">No downloads yet</p>
      <p className="dashboard-empty-subtitle">Your exported resumes will appear here.</p>
      <div className="dashboard-empty-actions">
        <button className="btn btn-primary" onClick={onCreateNew}>Create New Resume</button>
        <button className="btn btn-outline" onClick={onNavigateMyResumes}>Go to My Resumes</button>
      </div>
    </div>
  );
};

export default DownloadEmptyState;
