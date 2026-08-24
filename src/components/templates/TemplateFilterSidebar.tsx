import React, { useState } from 'react';
import { Filter, X } from 'lucide-react';
import { templateCategories, templateIndustries } from '../../data/templates/templateRegistry';
import { TemplateAccessFilter } from './TemplateFilters';

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  accessFilter: TemplateAccessFilter;
  onAccessFilterChange: (filter: TemplateAccessFilter) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  industryFilter: string;
  onIndustryFilterChange: (value: string) => void;
  sort: 'featured' | 'newest' | 'free' | 'premium' | 'az';
  onSortChange: (value: 'featured' | 'newest' | 'free' | 'premium' | 'az') => void;
  resultCount: number;
  onClose?: () => void;
}

const TemplateFilterSidebar: React.FC<Props> = ({
  search,
  onSearchChange,
  accessFilter,
  onAccessFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  industryFilter,
  onIndustryFilterChange,
  sort,
  onSortChange,
  resultCount,
  onClose,
}) => {
  return (
    <aside className="template-filter-sidebar">
      {onClose && (
        <div className="template-filter-sidebar-header">
          <span className="template-filter-sidebar-title">Filters</span>
          <button className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Close filters">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="template-filter-section">
        <label className="template-filter-label">Search</label>
        <div className="template-filter-search">
          <Filter size={14} />
          <input
            type="text"
            placeholder="Search templates..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search templates"
          />
          {search && (
            <button className="template-filter-clear" onClick={() => onSearchChange('')} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="template-filter-section">
        <label className="template-filter-label">Access</label>
        <div className="template-filter-segmented" role="group" aria-label="Access filter">
          {[
            { key: 'all', label: 'All' },
            { key: 'free', label: 'Free' },
            { key: 'premium', label: 'Premium' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              role="radio"
              aria-checked={accessFilter === item.key}
              className={`template-filter-segmented-btn ${accessFilter === item.key ? 'template-filter-segmented-btn--active' : ''}`}
              onClick={() => onAccessFilterChange(item.key as TemplateAccessFilter)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="template-filter-section">
        <label className="template-filter-label">Category</label>
        <select
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          aria-label="Filter by category"
          className="template-filter-select"
        >
          <option value="All">All Categories</option>
          {templateCategories.filter((c) => c !== 'All').map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="template-filter-section">
        <label className="template-filter-label">Industry</label>
        <select
          value={industryFilter}
          onChange={(e) => onIndustryFilterChange(e.target.value)}
          aria-label="Filter by industry"
          className="template-filter-select"
        >
          <option value="All">All Industries</option>
          {templateIndustries.map((industry) => (
            <option key={industry} value={industry}>
              {industry}
            </option>
          ))}
        </select>
      </div>

      <div className="template-filter-section">
        <label className="template-filter-label">Sort By</label>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as any)}
          aria-label="Sort templates"
          className="template-filter-select"
        >
          <option value="featured">Featured</option>
          <option value="newest">Newest</option>
          <option value="free">Free First</option>
          <option value="premium">Premium First</option>
          <option value="az">A-Z</option>
        </select>
      </div>

      <div className="template-filter-footer">
        <span className="template-filter-count">{resultCount} templates</span>
      </div>
    </aside>
  );
};

export default TemplateFilterSidebar;
