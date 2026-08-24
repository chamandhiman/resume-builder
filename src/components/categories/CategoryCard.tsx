import React, { useState } from 'react';
import { Eye, Crown } from 'lucide-react';
import { TemplateRegistryEntry } from '../../data/templates/templateRegistry';
import TemplateThumbnail from '../templates/TemplateThumbnail';
import { templateAccessService } from '../../services/templateAccessService';
import { useResume } from '../../hooks/useResume';

interface Props {
  category: {
    name: string;
    description: string;
    templateCount: number;
    previewTemplates: TemplateRegistryEntry[];
  };
  onExplore: (categoryName: string) => void;
  onPreviewTemplate: (template: TemplateRegistryEntry) => void;
}

const CategoryCard: React.FC<Props> = ({ category, onExplore, onPreviewTemplate }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { resume } = useResume();

  return (
    <div className="category-card">
      <div className="category-card-preview">
        {category.previewTemplates.map((template) => (
          <div key={template.id} className="category-preview-thumb" onClick={() => onPreviewTemplate(template)}>
            <TemplateThumbnail templateId={template.id} accentColor={template.accentColor} />
          </div>
        ))}
      </div>

      <div className="category-card-body">
        <div className="category-card-header">
          <div>
            <h3 className="category-card-title">{category.name}</h3>
            <p className="category-card-description">{category.description}</p>
          </div>
          <span className="category-card-count">{category.templateCount}</span>
        </div>

        <div className="category-card-footer">
          <button className="btn btn-sm btn-primary" onClick={() => onExplore(category.name)}>
            Explore Category →
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryCard;
