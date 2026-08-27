import React from 'react';
import { FileText } from 'lucide-react';

interface Props {
  onCreateNew: () => void;
  onClearFilters: () => void;
}

const TemplateEmptyState: React.FC<Props> = ({ onCreateNew, onClearFilters }) => {
  return (
    <div className="dashboard-empty">
      <div className="dashboard-empty-icon">
        <FileText size={32} />
      </div>
      <p className="dashboard-empty-title">No templates available yet.</p>
      <p className="dashboard-empty-subtitle">The template library is currently empty.</p>
      <div className="dashboard-empty-actions">
        <button className="btn btn-primary" onClick={onCreateNew}>Create New Resume</button>
        <button className="btn btn-outline" onClick={onClearFilters}>Clear Filters</button>
      </div>
    </div>
  );
};

export default TemplateEmptyState;
