import React from 'react';
import { useDroppable } from '@dnd-kit/core';

interface InsertionDropZoneProps {
  id: string;
  isActive: boolean;
  className?: string;
}

const InsertionDropZone: React.FC<InsertionDropZoneProps> = ({ id, isActive, className }) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`editor-only ${className || ''}`}
      style={{
        height: isOver || isActive ? 24 : 4,
        transition: 'height 150ms ease, background 150ms ease, border-color 150ms ease',
        background: isOver || isActive ? 'rgba(99,102,241,0.08)' : 'transparent',
        borderTop: isOver || isActive ? '2px solid #6366F1' : '2px solid transparent',
        borderRadius: 2,
        cursor: 'copy',
        position: 'relative',
      }}
    >
      {(isOver || isActive) && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: 10,
            fontWeight: 700,
            color: '#6366F1',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {isActive ? 'INSERT HERE' : 'INSERT HERE'}
        </div>
      )}
    </div>
  );
};

export default InsertionDropZone;
