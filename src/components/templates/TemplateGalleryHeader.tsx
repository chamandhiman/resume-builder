import React from 'react';
import { Plus } from 'lucide-react';

interface Props {
  title?: string;
  subtitle?: string;
  resultCount: number;
  onCreateNew: () => void;
}

const TemplateGalleryHeader: React.FC<Props> = ({ title = 'Resume Templates', subtitle = 'Choose a professional template and make it yours.', resultCount, onCreateNew }) => {
  return (
    <div className="template-gallery-header">
      <div className="template-gallery-header-text">
        <h1 className="template-gallery-title">{title}</h1>
        <p className="template-gallery-subtitle">{subtitle}</p>
        <p className="template-gallery-count">{resultCount} templates</p>
      </div>
      <button className="btn btn-primary" onClick={onCreateNew}>
        <Plus size={16} />
        Create New Resume
      </button>
    </div>
  );
};

export default TemplateGalleryHeader;
