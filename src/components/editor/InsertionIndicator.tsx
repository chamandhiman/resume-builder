import React from 'react';

interface InsertionIndicatorProps {
  position: 'before' | 'after';
}

const InsertionIndicator: React.FC<InsertionIndicatorProps> = ({ position }) => {
  return (
    <div
      style={{
        position: 'relative',
        height: position === 'before' ? 0 : 0,
        margin: position === 'before' ? '0 0 4px' : '4px 0 0',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          height: 2,
          background: '#6366F1',
          borderRadius: 1,
          boxShadow: '0 0 0 1px rgba(99,102,241,0.3)',
          ...(position === 'before' ? { top: -2 } : { bottom: -2 }),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          height: 8,
          background: 'rgba(99,102,241,0.08)',
          ...(position === 'before' ? { top: -6 } : { bottom: -6 }),
        }}
      />
    </div>
  );
};

export default InsertionIndicator;
