import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  RotateCcw, RotateCw, ZoomIn, ZoomOut, Maximize2, Type,
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  AlignJustify, ChevronDown, Eye
} from 'lucide-react';
import { useActiveEditable } from '../../hooks/useActiveEditable';

interface Props {
  zoom: number;
  setZoom: (z: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onPreview: () => void;
  onFit: () => void;
}

const FONT_SIZES = [10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32, 36, 40];

const Toolbar: React.FC<Props> = ({ zoom, setZoom, onUndo, onRedo, canUndo, canRedo, onPreview, onFit }) => {
  const [fontFamily, setFontFamily] = useState('Poppins');
  const [fontSize, setFontSize] = useState(14);
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    alignLeft: true,
    alignCenter: false,
    alignRight: false,
    justify: false,
  });
  const savedRangeRef = useRef<Range | null>(null);
  const { triggerSave } = useActiveEditable(() => {});

  const changeZoom = (delta: number) => setZoom(Math.max(0.3, Math.min(2, +(zoom + delta).toFixed(2))));

  const syncActiveFormats = useCallback(() => {
    setActiveFormats({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      alignLeft: document.queryCommandState('justifyLeft'),
      alignCenter: document.queryCommandState('justifyCenter'),
      alignRight: document.queryCommandState('justifyRight'),
      justify: document.queryCommandState('justifyFull'),
    });
  }, []);

  useEffect(() => {
    function onSelectionChange() {
      syncActiveFormats();
    }
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, [syncActiveFormats]);

  const saveSelection = useCallback(() => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  }, []);

  const restoreSelection = useCallback(() => {
    if (!savedRangeRef.current) return;
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(savedRangeRef.current);
    savedRangeRef.current = null;
  }, []);

  const ensureEditableParent = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let node = sel.getRangeAt(0).commonAncestorContainer;
    while (node && node !== document.body) {
      if (node.nodeType === 1 && (node as HTMLElement).isContentEditable) {
        return;
      }
      const parent = node.parentNode;
      node = parent ?? node;
    }
  };

  const applyFormat = (command: string, value?: string) => {
    restoreSelection();
    ensureEditableParent();
    document.execCommand(command, false, value);
    triggerSave();
    syncActiveFormats();
  };

  const handleFontMouseDown = (e: React.MouseEvent<HTMLSelectElement>) => {
    saveSelection();
  };

  const handleFontChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const font = e.target.value;
    setFontFamily(font);
    restoreSelection();
    ensureEditableParent();
    document.execCommand('fontName', false, font);
    triggerSave();
    syncActiveFormats();
  };

  const handleSizeMouseDown = (e: React.MouseEvent<HTMLSelectElement>) => {
    saveSelection();
  };

  const handleSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const size = parseInt(e.target.value, 10);
    setFontSize(size);
    restoreSelection();
    ensureEditableParent();
    document.execCommand('fontSize', false, '7');
    const fonts = document.querySelectorAll('font[size="7"]');
    fonts.forEach((fontEl) => {
      const span = document.createElement('span');
      span.style.fontSize = `${size}px`;
      span.innerHTML = fontEl.innerHTML;
      if (fontEl.parentNode) {
        fontEl.parentNode.replaceChild(span, fontEl);
      }
    });
    triggerSave();
    syncActiveFormats();
  };

  const handleColor = () => {
    applyFormat('foreColor', '#E8FF5A');
  };

  const handleAlign = (command: string) => {
    restoreSelection();
    ensureEditableParent();
    document.execCommand(command, false, undefined);
    triggerSave();
    syncActiveFormats();
  };

  const handleClearFormat = () => {
    restoreSelection();
    ensureEditableParent();
    document.execCommand('removeFormat', false, undefined);
    document.execCommand('unlink', false, undefined);
    triggerSave();
    syncActiveFormats();
  };

  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); onUndo(); }} title="Undo" disabled={!canUndo}>
          <RotateCcw size={15} />
        </button>
        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); onRedo(); }} title="Redo" disabled={!canRedo}>
          <RotateCw size={15} />
        </button>

        <div className="toolbar-separator" />

        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); changeZoom(-0.1); }} title="Zoom out">
          <ZoomOut size={14} />
        </button>
        <div className="zoom-value">{Math.round(zoom * 100)}%</div>
        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); changeZoom(0.1); }} title="Zoom in">
          <ZoomIn size={14} />
        </button>
        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); onFit(); }} title="Fit to screen">
          <Maximize2 size={14} />
        </button>
      </div>

      <div className="toolbar-group">
        <div className="toolbar-select-wrap">
          <select className="toolbar-select" value={fontFamily} onChange={handleFontChange} onMouseDown={handleFontMouseDown}>
            <option value="Poppins">Poppins</option>
            <option value="Inter">Inter</option>
            <option value="Georgia">Georgia</option>
            <option value="Arial">Arial</option>
            <option value="Times New Roman">Times New Roman</option>
          </select>
        </div>
        <div className="toolbar-select-wrap">
          <select className="toolbar-select" value={fontSize} onChange={handleSizeChange} onMouseDown={handleSizeMouseDown}>
            {FONT_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="toolbar-separator" />

        <button
          className={`toolbar-btn ${activeFormats.bold ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); applyFormat('bold'); }}
          title="Bold"
        >
          <Bold size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.italic ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); applyFormat('italic'); }}
          title="Italic"
        >
          <Italic size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.underline ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); applyFormat('underline'); }}
          title="Underline"
        >
          <Underline size={14} />
        </button>
        <button className="toolbar-btn toolbar-text-color" title="Text color" onMouseDown={(e) => { e.preventDefault(); handleColor(); }}>
          <Type size={14} />
          <span className="toolbar-text-color-indicator" />
        </button>

        <div className="toolbar-separator" />

        <button
          className={`toolbar-btn ${activeFormats.alignLeft ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); handleAlign('justifyLeft'); }}
          title="Align left"
        >
          <AlignLeft size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.alignCenter ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); handleAlign('justifyCenter'); }}
          title="Align center"
        >
          <AlignCenter size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.alignRight ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); handleAlign('justifyRight'); }}
          title="Align right"
        >
          <AlignRight size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.justify ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); handleAlign('justifyFull'); }}
          title="Justify"
        >
          <AlignJustify size={14} />
        </button>
        <button className="toolbar-btn" title="Clear formatting" onMouseDown={(e) => { e.preventDefault(); handleClearFormat(); }}>
          <span style={{ fontSize: '12px', fontWeight: '700' }}>T</span>
          <ChevronDown size={10} />
        </button>
      </div>

      <div className="toolbar-spacer" />

      <div className="toolbar-group">
        <button className="btn btn-preview" onMouseDown={(e) => { e.preventDefault(); onPreview(); }}>
          <Eye size={14} />
          Preview
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
