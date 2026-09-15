import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { WidgetPreview } from '../../config/widgetRegistry';
import { ResumeBlockType } from '../../types';

interface VariantPreviewPopoverProps {
  type: ResumeBlockType;
  variantId: string;
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
}

const VariantPreviewPopover: React.FC<VariantPreviewPopoverProps> = ({ type, variantId, anchorRef, onClose }) => {
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const popoverWidth = 420;
    const gap = 16;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = rect.right + gap;
    let top = rect.top;

    if (left + popoverWidth > viewportWidth - 16) {
      left = rect.left - popoverWidth - gap;
    }
    if (left < 16) {
      left = 16;
    }

    setPosition({ top, left });
  }, [anchorRef]);

  useEffect(() => {
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [updatePosition]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const popoverEl = popoverRef.current;
      const anchorEl = anchorRef.current;
      if (popoverEl && !popoverEl.contains(target) && anchorEl && !anchorEl.contains(target)) {
        onClose();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, anchorRef]);

  if (!position) return null;

  return createPortal(
    <div
      ref={popoverRef}
      className="variant-preview-popover"
      style={{
        position: 'fixed',
        top: position.top,
        left: position.left,
        width: 320,
        maxHeight: 'min(520px, calc(100vh - 32px))',
        overflowY: 'auto',
        background: '#ffffff',
        borderRadius: 12,
        boxShadow: '0 20px 60px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06)',
        zIndex: 9999,
        padding: 0,
      }}
    >
      <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid #f1f5f9', background: '#fafafa', borderRadius: '12px 12px 0 0' }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: '#6366F1', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
          Preview
        </div>
      </div>
      <div style={{ padding: '20px 22px 22px', background: '#fff', borderRadius: '0 0 12px 12px' }}>
        <div style={{ padding: '20px 24px 24px', background: '#ffffff', border: '1px solid #f1f5f9', borderRadius: 8 }}>
          <WidgetPreview type={type} variantId={variantId} />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default VariantPreviewPopover;
