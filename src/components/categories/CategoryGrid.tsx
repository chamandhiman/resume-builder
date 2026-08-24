import React from 'react';
import { TemplateRegistryEntry } from '../../data/templates/templateRegistry';
import CategoryCard from './CategoryCard';

interface Props {
  categories: {
    name: string;
    description: string;
    templateCount: number;
    previewTemplates: TemplateRegistryEntry[];
  }[];
  onExplore: (categoryName: string) => void;
  onPreviewTemplate: (template: TemplateRegistryEntry) => void;
}

const CategoryGrid: React.FC<Props> = ({ categories, onExplore, onPreviewTemplate }) => {
  return (
    <div className="category-grid">
      {categories.map((category) => (
        <CategoryCard
          key={category.name}
          category={category}
          onExplore={onExplore}
          onPreviewTemplate={onPreviewTemplate}
        />
      ))}
    </div>
  );
};

export default CategoryGrid;
