import React from 'react';
import { TemplateRegistryEntry } from '../../data/templates/templateRegistry';
import { templateAccessService } from '../../services/templateAccessService';
import { ResumePreviewProvider } from '../../context/ResumePreviewProvider';

interface TemplatePreviewModalProps {
  template: TemplateRegistryEntry;
  onClose: () => void;
  onUse: (template: TemplateRegistryEntry) => void;
  isCurrentTemplate: boolean;
}

const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({ template, onClose, onUse, isCurrentTemplate }) => {
  const isPremium = template.isPremium;
  const isUnlocked = templateAccessService.isTemplateUnlocked(template.id);
  const PreviewComponent = template.component;
  const previewData = template.createTemplate();

  return (
    <div className="template-preview-overlay" onClick={onClose}>
      <div className="template-preview-modal" onClick={(e) => e.stopPropagation()}>
        <div className="template-preview-header">
          <div>
            <h3 className="template-preview-title">{template.name}</h3>
            <p className="template-preview-subtitle">{template.description}</p>
          </div>
          <button className="template-preview-close" onClick={onClose} aria-label="Close preview" type="button">
            <span className="template-preview-close-x">×</span>
          </button>
        </div>

        <div className="template-preview-body">
          <div className="template-preview-canvas" style={{ overflow: 'hidden', background: '#f1f5f9' }}>
            <div style={{ width: 794, transform: 'scale(0.72)', transformOrigin: 'top center', margin: '20px auto -300px' }}>
              <ResumePreviewProvider data={previewData}>
                <PreviewComponent resume={previewData} />
              </ResumePreviewProvider>
            </div>
          </div>
        </div>

        <div className="template-preview-actions">
          <button className="btn btn-outline template-preview-cancel" onClick={onClose} type="button">
            Cancel
          </button>
          {isCurrentTemplate ? (
            <button className="btn btn-accent template-preview-current" disabled type="button">
              ✓ Current Template
            </button>
          ) : isPremium && !isUnlocked ? (
            <button className="btn btn-premium template-preview-upgrade" onClick={() => onUse(template)} type="button">
              Upgrade to Premium
            </button>
          ) : (
            <button className="btn btn-primary template-preview-use" onClick={() => onUse(template)} type="button">
              Use This Template
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplatePreviewModal;
