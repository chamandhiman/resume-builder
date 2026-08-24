import React, { memo } from 'react';
import { TemplateRegistryEntry } from '../../data/templates/templateRegistry';
import TemplateCard from './TemplateCard';

interface Props {
  templates: TemplateRegistryEntry[];
  onPreview: (template: TemplateRegistryEntry) => void;
  onUse: (template: TemplateRegistryEntry) => void;
  currentTemplateId?: string;
}

const TemplateGrid: React.FC<Props> = ({ templates, onPreview, onUse, currentTemplateId }) => {
  return (
    <div className="template-gallery-grid">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          onPreview={onPreview}
          onUse={onUse}
          isCurrentTemplate={currentTemplateId === template.id}
        />
      ))}
    </div>
  );
};

export default memo(TemplateGrid);
