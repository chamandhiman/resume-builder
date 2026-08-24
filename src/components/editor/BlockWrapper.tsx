import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Copy, Trash2, Plus } from 'lucide-react';
import { ResumeBlock } from '../../types';
import { BlockRenderer, getBlockLabel } from './BlockRenderers';
import { useResume } from '../../hooks/useResume';

interface BlockWrapperProps {
  block: ResumeBlock;
  onInsertBefore: (blockId: string) => void;
  onInsertAfter: (blockId: string) => void;
}

const BlockWrapper: React.FC<BlockWrapperProps> = ({ block, onInsertBefore, onInsertAfter }) => {
  const [hovered, setHovered] = useState(false);
  const { updateBlock, deleteBlock, duplicateBlock, addBlockAfter } = useResume();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform && { x: transform.x, y: transform.y, scaleX: 1, scaleY: 1 }),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative',
    marginBottom: 4,
    borderRadius: 4,
    border: '1px solid transparent',
  };

  if (hovered && !isDragging) {
    style.borderColor = '#e5e7eb';
    style.background = '#fafafa';
    style.padding = '8px';
    style.marginLeft = '-8px';
    style.marginRight = '-8px';
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <div
          {...attributes}
          {...listeners}
          style={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'grab',
            padding: '4px 2px',
            color: hovered ? '#6366F1' : 'transparent',
            transition: 'color 150ms',
            flexShrink: 0,
            marginTop: 2,
          }}
        >
          <GripVertical size={14} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, opacity: hovered ? 1 : 0, transition: 'opacity 150ms' }}>
            <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#888' }}>
              {getBlockLabel(block.type)}
            </span>
            <button
              type="button"
              onClick={() => duplicateBlock(block.id)}
              onMouseDown={(e) => e.preventDefault()}
              title="Duplicate"
              style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: '2px 4px', borderRadius: 4 }}
            >
              <Copy size={12} />
            </button>
            <button
              type="button"
              onClick={() => deleteBlock(block.id)}
              onMouseDown={(e) => e.preventDefault()}
              title="Delete"
              style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: '2px 4px', borderRadius: 4 }}
            >
              <Trash2 size={12} />
            </button>
          </div>
          <BlockRenderer block={block} />
        </div>
      </div>
    </div>
  );
};

export default BlockWrapper;
