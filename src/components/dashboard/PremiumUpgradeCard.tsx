import React from 'react';
import { Crown, Check } from 'lucide-react';

const PremiumUpgradeCard: React.FC = () => {
  return (
    <div className="dashboard-section">
      <div className="dashboard-premium-card">
        <div className="dashboard-premium-header">
          <Crown size={20} />
          <h3 className="dashboard-section-title">Unlock Premium</h3>
        </div>
        <p className="dashboard-premium-subtitle">Get access to premium templates, unlimited downloads and advanced export options.</p>
        <ul className="dashboard-premium-checklist">
          {['50+ Premium Templates', 'Unlimited Downloads', 'Multiple Export Formats', 'Priority Support'].map((item) => (
            <li key={item} className="dashboard-premium-check">
              <Check size={14} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <button className="btn btn-primary" style={{ width: '100%', marginTop: 12 }}>
          Upgrade Now
        </button>
      </div>
    </div>
  );
};

export default PremiumUpgradeCard;
