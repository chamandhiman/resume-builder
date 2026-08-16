import React, { useState } from 'react';
import { Template } from '../../types';

interface Props {
  templates: Template[];
  selected: string;
  onSelect: (id: string) => void;
}

const TemplatePanel: React.FC<Props> = ({ templates, selected, onSelect }) => {
  const [category, setCategory] = useState<string>('All');
  const [premiumModal, setPremiumModal] = useState<Template | null>(null);

  const visible = templates.filter((t) => category === 'All' || t.category === category);

  return (
    <aside className="template-panel">
      <div className="template-panel-tabs">
        <button className={`template-panel-tab ${category === 'All' ? 'active' : ''}`} onClick={() => setCategory('All')}>All</button>
      </div>

      <div className="template-panel-body">
        <div className="template-section-title">
          <div>Templates</div>
        </div>

        <div className="template-grid">
          {visible.map((t) => (
            <div
              key={t.id}
              className={`template-card ${selected === t.id ? 'selected' : ''}`}
              onClick={() => {
                if (t.isPremium) setPremiumModal(t);
                else onSelect(t.id);
              }}
              role="button"
              tabIndex={0}
            >
              <div className="template-card-preview" />
              <div className={`template-card-badge ${t.isPremium ? 'badge-premium' : 'badge-free'}`}>{t.isPremium ? '$' + (t.price ?? 5) : 'FREE'}</div>
              <div className="template-card-name">{t.name}</div>
            </div>
          ))}
        </div>

        {premiumModal && (
          <div className="modal-overlay" onClick={() => setPremiumModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <div className="modal-title">Premium Template</div>
                  <div className="modal-subtitle">{premiumModal.name}</div>
                </div>
                <div>${premiumModal.price ?? 5}</div>
              </div>

              <div className="modal-body">
                <p className="modal-description">{premiumModal.description}</p>
              </div>

              <div className="modal-actions">
                <button className="btn btn-outline" onClick={() => setPremiumModal(null)}>Cancel</button>
                <button
                  className="btn btn-premium"
                  onClick={() => {
                    onSelect(premiumModal.id);
                    setPremiumModal(null);
                  }}
                >
                  Buy & Use Template
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default TemplatePanel;
