import React from 'react';
import { Plus, Layout, FileText, Briefcase, Download } from 'lucide-react';

interface Props {
  onCreateNew: () => void;
  onImport: () => void;
  onBrowseTemplates: () => void;
  onCreateCoverLetter: () => void;
  onCreateJob: () => void;
  onViewDownloads: () => void;
}

const QuickActions: React.FC<Props> = ({ onCreateNew, onImport, onBrowseTemplates, onCreateCoverLetter, onCreateJob, onViewDownloads }) => {
  const actions = [
    { label: 'Create Resume', hint: 'Start from scratch', icon: Plus, onClick: onCreateNew },
    { label: 'Browse Templates', hint: 'Explore resume designs', icon: Layout, onClick: onBrowseTemplates },
    { label: 'Create Cover Letter', hint: 'Write a professional letter', icon: FileText, onClick: onCreateCoverLetter },
    { label: 'My Downloads', hint: 'View and download files', icon: Download, onClick: onViewDownloads },
  ];

  return (
    <div className="dashboard-section">
      <div className="dashboard-section-header">
        <h3 className="dashboard-section-title">Quick Actions</h3>
      </div>
      <div className="dashboard-quick-actions">
        {actions.map((action) => (
          <button key={action.label} className="dashboard-quick-action-card" onClick={action.onClick}>
            <div className="dashboard-quick-action-icon">
              <action.icon size={16} />
            </div>
            <div>
              <div className="dashboard-quick-action-label">{action.label}</div>
              <div className="dashboard-quick-action-hint">{action.hint}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
