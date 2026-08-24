import React, { useState, useCallback } from 'react';
import { Eye, EyeOff, Trash2, ChevronUp, ChevronDown, GripVertical } from 'lucide-react';
import EditableText from '../common/EditableText';
import ElementControls from './ElementControls';

interface ResumeSectionData {
  id: string;
  type: string;
  title: string;
  visible: boolean;
  order: number;
}

interface Props {
  section: ResumeSectionData;
  onUpdateTitle: (title: string) => void;
  onDelete: () => void;
  onToggleVisibility?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  children: React.ReactNode;
  accentColor?: string;
}

const EditableSection: React.FC<Props> = ({
  section,
  onUpdateTitle,
  onDelete,
  onToggleVisibility,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  children,
  accentColor = '#DFFF00',
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`editable-section ${section.visible ? '' : 'editable-section--hidden'} ${hovered ? 'editable-section--active' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="editable-section-header">
        <div className="editable-section-title-row">
          {hovered && (
            <span className="editable-section-grip">
              <GripVertical size={14} />
            </span>
          )}
          <div className="editable-section-title">
            <EditableText
              value={section.title}
              onChange={onUpdateTitle}
              tag="span"
              style={{
                fontSize: '13px',
                fontWeight: '700',
                color: accentColor,
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
              }}
              placeholder="Section title"
            />
          </div>
          <div className="editable-section-actions">
            {onMoveUp && canMoveUp && (
              <button className="editable-section-action" onClick={onMoveUp} onMouseDown={(e) => e.preventDefault()} title="Move up">
                <ChevronUp size={14} />
              </button>
            )}
            {onMoveDown && canMoveDown && (
              <button className="editable-section-action" onClick={onMoveDown} onMouseDown={(e) => e.preventDefault()} title="Move down">
                <ChevronDown size={14} />
              </button>
            )}
            {onToggleVisibility && (
              <button className="editable-section-action" onClick={onToggleVisibility} onMouseDown={(e) => e.preventDefault()} title={section.visible ? 'Hide' : 'Show'}>
                {section.visible ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
            )}
            <button className="editable-section-action editable-section-action--delete" onClick={onDelete} onMouseDown={(e) => e.preventDefault()} title="Delete section">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        {!section.visible && (
          <div className="editable-section-hidden-badge">Hidden</div>
        )}
      </div>
      <div className="editable-section-body">
        {children}
      </div>
    </div>
  );
};

export default EditableSection;
