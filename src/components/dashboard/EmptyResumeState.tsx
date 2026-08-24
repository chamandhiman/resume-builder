import React from 'react';
import { FileText } from 'lucide-react';

interface Props {
  onCreateNew: () => void;
  onImport: () => void;
}

const EmptyResumeState: React.FC<Props> = ({ onCreateNew, onImport }) => {
  return (
    <div className="dashboard-empty">
      <div className="dashboard-empty-icon">
        <FileText size={32} />
      </div>
      <p className="dashboard-empty-title">No resumes yet</p>
      <p className="dashboard-empty-subtitle">Create your first professional resume and start building your career.</p>
      <div className="dashboard-empty-actions">
        <button className="btn btn-primary" onClick={onCreateNew}>Create New Resume</button>
        <button className="btn btn-outline" onClick={onImport}>Import Existing Resume</button>
      </div>
    </div>
  );
};

export default EmptyResumeState;
