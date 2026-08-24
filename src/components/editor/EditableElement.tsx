import React, { useState, useCallback } from 'react';

interface Props {
  id: string;
  children: React.ReactNode;
  onDelete?: () => void;
  className?: string;
  style?: React.CSSProperties;
  as?: keyof JSX.IntrinsicElements;
  onClick?: () => void;
}

const EditableElement: React.FC<Props> = ({
  id,
  children,
  onDelete,
  className = '',
  style,
  as = 'div',
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const [selected, setSelected] = useState(false);

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setSelected(true);
    onClick?.();
  }, [onClick]);

  const handleMouseEnter = useCallback(() => setHovered(true), []);
  const handleMouseLeave = useCallback(() => setHovered(false), []);

  const Tag = as as any;

  return (
    <Tag
      data-editable-element-id={id}
      className={`editable-element ${hovered || selected ? 'editable-element--active' : ''} ${selected ? 'editable-element--selected' : ''} ${className}`}
      style={style}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      {children}
      {(hovered || selected) && onDelete && (
        <div className="editable-element-actions">
          <button
            className="editable-element-delete"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            onMouseDown={(e) => e.preventDefault()}
            title="Delete"
          >
            ×
          </button>
        </div>
      )}
    </Tag>
  );
};

export default EditableElement;
