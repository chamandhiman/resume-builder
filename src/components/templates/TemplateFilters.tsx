import React from 'react';
import { TemplateRegistryEntry, templateCategories, templateIndustries, getFreeTemplates, getPremiumTemplates, searchTemplates } from '../../data/templates/templateRegistry';

export type TemplateAccessFilter = 'all' | 'free' | 'premium';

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
}

const TemplateFilters: React.FC<Props> = ({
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
}) => {
  return (
    <div className="template-filters">
      <div className="template-search">
        <input
          type="text"
          placeholder="Search templates..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search templates"
        />
      </div>

      <div className="template-filter-buttons">
        {[
          { key: 'all', label: 'All' },
          { key: 'free', label: 'Free' },
          { key: 'premium', label: 'Premium' },
        ].map((item) => (
          <button
            key={item.key}
            className={`template-filter-btn ${accessFilter === item.key ? 'active' : ''}`}
            onClick={() => onAccessFilterChange(item.key as TemplateAccessFilter)}
          >
            {item.label}
          </button>
        ))}
      </div>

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
  );
};

export default TemplateFilters;
