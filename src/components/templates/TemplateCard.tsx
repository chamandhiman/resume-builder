import React, { memo, useMemo } from 'react';
import { Crown, Eye } from 'lucide-react';
import { TemplateRegistryEntry } from '../../data/templates/templateRegistry';
import { templateAccessService } from '../../services/templateAccessService';
import { createPreviewResumeData } from '../../data/templates/templatePreviewData';
import { ResumePreviewProvider } from '../../context/ResumePreviewProvider';

interface Props {
  template: TemplateRegistryEntry;
  onPreview: (template: TemplateRegistryEntry) => void;
  onUse: (template: TemplateRegistryEntry) => void;
  isCurrentTemplate: boolean;
}

const TemplateCard: React.FC<Props> = ({ template, onPreview, onUse, isCurrentTemplate }) => {
  const isPremium = template.isPremium;
  const isUnlocked = templateAccessService.isTemplateUnlocked(template.id);
  const previewData = useMemo(() => createPreviewResumeData(template.id), [template.id]);
  const TemplateComponent = template.component;

  return (
    <div className="template-card">
      <div className="template-card-preview" onClick={() => onPreview(template)}>
        <div className="template-card-preview-inner">
          <ResumePreviewProvider data={previewData}>
            <TemplateComponent resume={previewData} />
          </ResumePreviewProvider>
        </div>
        <div className="template-card-preview-overlay">
          <Eye size={18} />
          <span>Preview</span>
        </div>
        {isPremium && (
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

        <div className="template-card-footer">
          {isCurrentTemplate ? (
            <button className="btn btn-sm btn-accent" disabled>
              ✓ Current Template
            </button>
          ) : isPremium && !isUnlocked ? (
            <button className="btn btn-sm btn-outline" onClick={() => onUse(template)}>
              <Crown size={14} />
              Unlock Template
            </button>
          ) : (
            <button className="btn btn-sm btn-primary" onClick={() => onUse(template)}>
              Use Template
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(TemplateCard);
