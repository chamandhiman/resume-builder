import React from 'react';
import { templateRegistry } from '../../data/templates/templateRegistry';

export type FormatFilter = 'all' | 'pdf' | 'docx';
export type DateFilter = 'all' | 'today' | 'week' | 'month';

interface Props {
  formatFilter: FormatFilter;
  templateFilter: string;
  dateFilter: DateFilter;
  onFormatFilterChange: (filter: FormatFilter) => void;
  onTemplateFilterChange: (templateId: string) => void;
  onDateFilterChange: (filter: DateFilter) => void;
  sort: 'newest' | 'oldest' | 'name-asc' | 'name-desc';
  onSortChange: (sort: 'newest' | 'oldest' | 'name-asc' | 'name-desc') => void;
}

const DownloadFilters: React.FC<Props> = ({ formatFilter, templateFilter, dateFilter, onFormatFilterChange, onTemplateFilterChange, onDateFilterChange, sort, onSortChange }) => {
  return (
    <div className="download-filters">
      <select value={formatFilter} onChange={(e) => onFormatFilterChange(e.target.value as FormatFilter)} aria-label="Filter by format">
        <option value="all">All Formats</option>
        <option value="pdf">PDF</option>
        <option value="docx">DOCX</option>
      </select>

      <select value={templateFilter} onChange={(e) => onTemplateFilterChange(e.target.value)} aria-label="Filter by template">
        <option value="">All Templates</option>
        {templateRegistry.map((template) => (
          <option key={template.id} value={template.id}>
            {template.name}
          </option>
        ))}
      </select>

      <select value={dateFilter} onChange={(e) => onDateFilterChange(e.target.value as DateFilter)} aria-label="Filter by date">
        <option value="all">All Time</option>
        <option value="today">Today</option>
        <option value="week">This Week</option>
        <option value="month">This Month</option>
      </select>

      <select value={sort} onChange={(e) => onSortChange(e.target.value as any)} aria-label="Sort downloads">
        <option value="newest">Newest First</option>
        <option value="oldest">Oldest First</option>
        <option value="name-asc">Name A-Z</option>
        <option value="name-desc">Name Z-A</option>
      </select>
    </div>
  );
};

export default DownloadFilters;
