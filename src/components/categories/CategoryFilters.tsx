import React from 'react';

export type CategoryAccessFilter = 'all' | 'free' | 'premium';
export type CategorySortOption = 'featured' | 'az' | 'most';

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  accessFilter: CategoryAccessFilter;
  onAccessFilterChange: (filter: CategoryAccessFilter) => void;
  sort: CategorySortOption;
  onSortChange: (sort: CategorySortOption) => void;
}

const CategoryFilters: React.FC<Props> = ({ search, onSearchChange, accessFilter, onAccessFilterChange, sort, onSortChange }) => {
  return (
    <div className="category-filters">
      <div className="category-search">
        <input
          type="text"
          placeholder="Search categories..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search categories"
        />
      </div>

      <div className="category-filter-buttons">
        {[
          { key: 'all', label: 'All Categories' },
          { key: 'free', label: 'Free' },
          { key: 'premium', label: 'Premium' },
        ].map((item) => (
          <button
            key={item.key}
            className={`category-filter-btn ${accessFilter === item.key ? 'active' : ''}`}
            onClick={() => onAccessFilterChange(item.key as CategoryAccessFilter)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as CategorySortOption)}
        aria-label="Sort categories"
        className="category-filter-select"
      >
        <option value="featured">Featured</option>
        <option value="az">A-Z</option>
        <option value="most">Most Templates</option>
      </select>
    </div>
  );
};

export default CategoryFilters;
