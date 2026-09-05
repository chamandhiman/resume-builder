import React, { memo } from 'react';
import { Crown, Plus } from 'lucide-react';
import { TemplateRegistryEntry } from '../../data/templates/templateRegistry';
import { templateAccessService } from '../../services/templateAccessService';
import { ResumePreviewProvider } from '../../context/ResumePreviewProvider';

interface Props {
  template: TemplateRegistryEntry;
  onUse: (template: TemplateRegistryEntry) => void;
}

const TemplateCard: React.FC<Props> = ({ template, onUse }) => {
  const isPremium = template.isPremium;
  const isUnlocked = templateAccessService.isTemplateUnlocked(template.id);
  const PreviewComponent = template.component;
  const previewData = template.createTemplate();

  return (
    <div className="template-card">
      <div className="template-card-preview">
        <div className="template-card-preview-inner">
          {template.preview ? (
            <img src={template.preview} alt={template.name} className="template-card-preview-image" />
          ) : (
            <div style={{ width: 794, transform: 'scale(0.27)', transformOrigin: 'top left' }}>
              <ResumePreviewProvider data={previewData}>
                <PreviewComponent resume={previewData} />
              </ResumePreviewProvider>
            </div>
          )}
        </div>
        <div className="template-card-action-overlay">
          {isPremium && !isUnlocked ? (
            <button className="template-card-action-btn" disabled>
              <Crown size={14} />
              Unlock Template
            </button>
          ) : (
            <button className="template-card-action-btn" onClick={() => onUse(template)}>
              <Plus size={14} />
              Use Template
            </button>
          )}
        </div>
        {isPremium && isUnlocked && (
          <div className="template-card-premium-overlay">
            <Crown size={14} />
          </div>
        )}
      </div>

      <div className="template-card-body">
        <div className="template-card-header">
          <div>
            <div className="template-card-title">{template.name}</div>
            <div className="template-card-description">{template.description}</div>
          </div>
          {isPremium && (
            <span className="template-card-premium-badge">
              <Crown size={12} />
              Premium
            </span>
          )}
        </div>

        <div className="template-card-meta">
          <span className="template-card-category">{template.category}</span>
          <span className="template-card-dot">•</span>
          <span className="template-card-industry">{template.industries[0]}</span>
        </div>
      </div>
    </div>
  );
};

export default memo(TemplateCard);
