import React from 'react';
import { Check, Crown } from 'lucide-react';

const PlanUsageCard: React.FC = () => {
  return (
    <div className="dashboard-section">
      <div className="plan-usage-card">
        <div className="plan-usage-header">
          <div className="plan-usage-title-group">
            <h3 className="dashboard-section-title">Plan & Usage</h3>
            <span className="plan-usage-badge">Free Plan</span>
          </div>
        </div>
        <ul className="plan-usage-list">
          <li className="plan-usage-item">
            <Check size={14} className="plan-usage-check" />
            <span>5 Resume Templates</span>
          </li>
          <li className="plan-usage-item">
            <Check size={14} className="plan-usage-check" />
            <span>Unlimited Downloads</span>
          </li>
          <li className="plan-usage-item">
            <Check size={14} className="plan-usage-check" />
            <span>Basic Export (PDF/DOCX)</span>
          </li>
          <li className="plan-usage-item">
            <Check size={14} className="plan-usage-check" />
            <span>Cover Letter Builder</span>
          </li>
        </ul>
        <button className="btn btn-upgrade plan-usage-cta">
          <Crown size={14} />
          Upgrade to Premium
        </button>
      </div>
    </div>
  );
};

export default PlanUsageCard;
