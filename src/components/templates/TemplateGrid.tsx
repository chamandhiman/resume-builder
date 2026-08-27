import React, { memo } from 'react';
import { TemplateRegistryEntry } from '../../data/templates/templateRegistry';
import TemplateCard from './TemplateCard';

interface Props {
  templates: TemplateRegistryEntry[];
  onUse: (template: TemplateRegistryEntry) => void;
}

const TemplateGrid: React.FC<Props> = ({ templates, onUse }) => {
  return (
    <div className="template-gallery-grid">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          onUse={onUse}
        />
      ))}
    </div>
  );
};

export default memo(TemplateGrid);
