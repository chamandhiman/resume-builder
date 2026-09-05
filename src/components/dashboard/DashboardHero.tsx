import React from 'react';
import { Plus, Rocket, Sparkles, CheckCircle2, Settings } from 'lucide-react';
import resumeSample from '../../assets/images/resume-sample.png';

interface Feature {
  icon: React.ElementType;
  title: string;
  description: string;
  accent: string;
}

interface Props {
  onCreateNew: () => void;
  onBrowseTemplates: () => void;
}

const features: Feature[] = [
  { icon: Rocket, title: 'Professional Templates', description: 'ATS-friendly templates\ndesigned by experts', accent: '#A855F7' },
  { icon: Sparkles, title: 'Easy Customization', description: 'Drag, drop and customize\nwith ease', accent: '#3B82F6' },
  { icon: CheckCircle2, title: 'Export & Download', description: 'PDF, DOCX and more\nformats supported', accent: '#DFFF00' },
];

const DashboardHero: React.FC<Props> = ({ onCreateNew, onBrowseTemplates }) => {
  return (
    <div className="dashboard-hero">
      <div className="dashboard-hero-visual">
        <img src={resumeSample} alt="Resume preview" className="dashboard-hero-image" />
      </div>

      <div className="dashboard-hero-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="dashboard-hero-badge">
            <Sparkles size={14} />
            Stand Out
          </div>
          <button className="dashboard-hero-settings-btn" aria-label="Settings" type="button">
            <Settings size={18} />
          </button>
        </div>
        <h1 className="dashboard-hero-title">
          Create Your<br />
          <span className="dashboard-hero-title-gradient">Next Opportunity</span>
        </h1>
        <p className="dashboard-hero-subtitle">
          Build a professional resume that gets you noticed and lands you more interviews.
        </p>
        <div className="dashboard-hero-actions">
          <button className="btn btn-primary dashboard-hero-primary" onClick={onCreateNew}>
            <Plus size={18} />
            Create New Resume
          </button>
          <button className="btn btn-outline dashboard-hero-secondary" onClick={onBrowseTemplates}>
            <span className="dashboard-hero-secondary-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
            </span>
            Browse Templates
          </button>
        </div>

        <div className="dashboard-hero-features">
          {features.map((feature) => (
            <div key={feature.title} className="dashboard-hero-feature">
              <div className="dashboard-hero-feature-icon" style={{ background: `${feature.accent}18`, color: feature.accent }}>
                <feature.icon size={18} />
              </div>
              <div>
                <div className="dashboard-hero-feature-title">{feature.title}</div>
                <div className="dashboard-hero-feature-desc">{feature.description.split('\n')[0]}</div>
                <div className="dashboard-hero-feature-desc">{feature.description.split('\n')[1]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardHero;
