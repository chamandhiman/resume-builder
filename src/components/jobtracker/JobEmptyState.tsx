import React from 'react';
import { Briefcase } from 'lucide-react';

interface Props {
  onCreateNew: () => void;
}

const JobEmptyState: React.FC<Props> = ({ onCreateNew }) => {
  return (
    <div className="dashboard-empty">
      <div className="dashboard-empty-icon">
        <Briefcase size={32} />
      </div>
      <p className="dashboard-empty-title">Start tracking your job search</p>
      <p className="dashboard-empty-subtitle">Keep your applications, interviews and follow-ups organized in one place.</p>
      <div className="dashboard-empty-actions">
        <button className="btn btn-primary" onClick={onCreateNew}>+ Add Your First Job</button>
      </div>
    </div>
  );
};

export default JobEmptyState;
