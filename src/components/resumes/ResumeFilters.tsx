import React from 'react';
import { templateRegistry } from '../../data/templates/templateRegistry';

export type AccessFilter = 'all' | 'free' | 'premium';
export type TemplateFilter = string;

interface Props {
  accessFilter: AccessFilter;
  templateFilter: TemplateFilter;
  onAccessFilterChange: (filter: AccessFilter) => void;
  onTemplateFilterChange: (templateId: string) => void;
  sort: 'updated' | 'created' | 'name-asc' | 'name-desc';
  onSortChange: (sort: 'updated' | 'created' | 'name-asc' | 'name-desc') => void;
}

const ResumeFilters: React.FC<Props> = ({ accessFilter, templateFilter, onAccessFilterChange, onTemplateFilterChange, sort, onSortChange }) => {
  return (
    <div className="resume-filters">
      <select value={accessFilter} onChange={(e) => onAccessFilterChange(e.target.value as AccessFilter)} aria-label="Filter by access">
        <option value="all">All</option>
        <option value="free">Free</option>
        <option value="premium">Premium</option>
      </select>

      <select value={templateFilter} onChange={(e) => onTemplateFilterChange(e.target.value)} aria-label="Filter by template">
        <option value="">All Templates</option>
        {templateRegistry.map((template) => (
          <option key={template.id} value={template.id}>
            {template.name}
          </option>
        ))}
      </select>

      <select value={sort} onChange={(e) => onSortChange(e.target.value as any)} aria-label="Sort resumes">
        <option value="updated">Recently Updated</option>
        <option value="created">Recently Created</option>
        <option value="name-asc">Name A-Z</option>
        <option value="name-desc">Name Z-A</option>
      </select>
    </div>
  );
};

export default ResumeFilters;
