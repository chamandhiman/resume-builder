import React from 'react';
import { FileText, Plus } from 'lucide-react';

interface Props {
  onCreateNew: () => void;
}

const DashboardHero: React.FC<Props> = ({ onCreateNew }) => {
  return (
    <div className="dashboard-hero">
      <div className="dashboard-hero-icon">
        <FileText size={22} />
      </div>
      <div className="dashboard-hero-content">
        <h2 className="dashboard-hero-title">Create Your Professional Resume</h2>
        <p className="dashboard-hero-subtitle">
          Stand out from the crowd with a polished resume designed for your next opportunity.
        </p>
      </div>
      <button className="btn btn-primary dashboard-hero-cta" onClick={onCreateNew}>
        <Plus size={16} />
        Create New Resume
      </button>
    </div>
  );
};

export default DashboardHero;
