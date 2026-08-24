import React from 'react';

interface SectionHeadingProps {
  title: string;
  accentColor?: string;
  onAdd: () => void;
  addLabel?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({ title, accentColor = '#E8FF5A', onAdd, addLabel = 'Add' }) => {
  return (
    <div className="section-heading-row" style={{ color: accentColor }}>
      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: accentColor, flexShrink: 0 }} />
      <span className="section-heading-title" style={{ color: accentColor }}>{title}</span>
      <button type="button" className="section-heading-add" onClick={onAdd} onMouseDown={(e) => e.preventDefault()} style={{ color: accentColor }}>
        +
      </button>
    </div>
  );
};

interface ItemControlProps {
  onDelete: () => void;
}

export const ItemControl: React.FC<ItemControlProps> = ({ onDelete }) => (
  <button
    type="button"
    className="section-item-delete"
    onClick={onDelete}
    title="Remove"
    onMouseDown={(e) => e.preventDefault()}
  >
    ×
  </button>
);

interface AddControlProps {
  onClick: () => void;
  label?: string;
}

export const AddControl: React.FC<AddControlProps> = ({ onClick, label = 'Add' }) => (
  <button
    type="button"
    className="section-add-btn"
    onClick={onClick}
    onMouseDown={(e) => e.preventDefault()}
  >
    + {label}
  </button>
);
