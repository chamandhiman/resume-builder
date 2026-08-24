import React from 'react';
import { FileText } from 'lucide-react';

interface Props {
  onCreateNew: () => void;
}

const CoverLetterEmptyState: React.FC<Props> = ({ onCreateNew }) => {
  return (
    <div className="dashboard-empty">
      <div className="dashboard-empty-icon">
        <FileText size={32} />
      </div>
      <p className="dashboard-empty-title">No cover letters yet</p>
      <p className="dashboard-empty-subtitle">Create a professional cover letter for your next application.</p>
      <div className="dashboard-empty-actions">
        <button className="btn btn-primary" onClick={onCreateNew}>+ Create Cover Letter</button>
      </div>
    </div>
  );
};

export default CoverLetterEmptyState;
