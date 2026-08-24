import React from 'react';

export type CoverLetterSortOption = 'updated' | 'created' | 'name-asc' | 'name-desc';

interface Props {
  sort: CoverLetterSortOption;
  onSortChange: (sort: CoverLetterSortOption) => void;
}

const CoverLetterFilters: React.FC<Props> = ({ sort, onSortChange }) => {
  return (
    <div className="resume-filters">
      <select value={sort} onChange={(e) => onSortChange(e.target.value as CoverLetterSortOption)} aria-label="Sort cover letters">
        <option value="updated">Recently Updated</option>
        <option value="created">Oldest</option>
        <option value="name-asc">Name A-Z</option>
        <option value="name-desc">Name Z-A</option>
      </select>
    </div>
  );
};

export default CoverLetterFilters;
