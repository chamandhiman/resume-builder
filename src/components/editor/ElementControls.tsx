import React from 'react';
import { Trash2, GripVertical, Eye, EyeOff, ChevronUp, ChevronDown } from 'lucide-react';

interface Props {
  onDelete?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onToggleVisibility?: () => void;
  visible?: boolean;
  showGrip?: boolean;
  showMove?: boolean;
  showVisibility?: boolean;
}

const ElementControls: React.FC<Props> = ({
  onDelete,
  onMoveUp,
  onMoveDown,
  onToggleVisibility,
  visible = true,
  showGrip = true,
  showMove = false,
  showVisibility = false,
}) => {
  return (
    <div className="element-controls" onClick={(e) => e.stopPropagation()}>
      {showGrip && (
        <span className="element-controls-grip">
          <GripVertical size={12} />
        </span>
      )}
      {showMove && (
        <div className="element-controls-actions">
          <button className="element-controls-btn" onClick={onMoveUp} title="Move up" onMouseDown={(e) => e.preventDefault()}>
            <ChevronUp size={12} />
          </button>
          <button className="element-controls-btn" onClick={onMoveDown} title="Move down" onMouseDown={(e) => e.preventDefault()}>
            <ChevronDown size={12} />
          </button>
        </div>
      )}
      {showVisibility && (
        <button className="element-controls-btn" onClick={onToggleVisibility} title={visible ? 'Hide' : 'Show'} onMouseDown={(e) => e.preventDefault()}>
          {visible ? <Eye size={12} /> : <EyeOff size={12} />}
        </button>
      )}
      {onDelete && (
        <button className="element-controls-btn element-controls-delete" onClick={onDelete} title="Delete" onMouseDown={(e) => e.preventDefault()}>
          <Trash2 size={12} />
        </button>
      )}
    </div>
  );
};

export default ElementControls;
