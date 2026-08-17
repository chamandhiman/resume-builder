import React from 'react';
import {
  RotateCcw, RotateCw, ZoomIn, ZoomOut, Maximize2, Type,
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  AlignJustify, ChevronDown, Eye
} from 'lucide-react';

interface Props {
  zoom: number;
  setZoom: (z: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onPreview: () => void;
}

const Toolbar: React.FC<Props> = ({ zoom, setZoom, onUndo, onRedo, canUndo, canRedo, onPreview }) => {
  const changeZoom = (delta: number) => setZoom(Math.max(0.3, Math.min(2, +(zoom + delta).toFixed(2))));

  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={onUndo} title="Undo" disabled={!canUndo}>
          <RotateCcw size={15} />
        </button>
        <button className="toolbar-btn" onClick={onRedo} title="Redo" disabled={!canRedo}>
          <RotateCw size={15} />
        </button>

        <div className="toolbar-separator" />

        <button className="toolbar-btn" onClick={() => changeZoom(-0.1)} title="Zoom out">
          <ZoomOut size={14} />
        </button>
        <div className="zoom-value">{Math.round(zoom * 100)}%</div>
        <button className="toolbar-btn" onClick={() => changeZoom(0.1)} title="Zoom in">
          <ZoomIn size={14} />
        </button>
        <button className="toolbar-btn" onClick={() => setZoom(1)} title="Fit to screen">
          <Maximize2 size={14} />
        </button>
      </div>

      <div className="toolbar-group">
        <div className="toolbar-select-wrap">
          <select className="toolbar-select" defaultValue="Poppins">
            <option>Poppins</option>
            <option>Inter</option>
            <option>Georgia</option>
          </select>
        </div>
        <div className="toolbar-select-wrap">
          <select className="toolbar-select" defaultValue="11">
            {[10, 11, 12, 13, 14, 16, 18, 20, 22].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="toolbar-separator" />

        <button className="toolbar-btn" title="Bold"><Bold size={14} /></button>
        <button className="toolbar-btn" title="Italic"><Italic size={14} /></button>
        <button className="toolbar-btn" title="Underline"><Underline size={14} /></button>
        <button className="toolbar-btn toolbar-text-color" title="Text color">
          <Type size={14} />
          <span className="toolbar-text-color-indicator" />
        </button>

        <div className="toolbar-separator" />

        <button className="toolbar-btn" title="Align left"><AlignLeft size={14} /></button>
        <button className="toolbar-btn" title="Align center"><AlignCenter size={14} /></button>
        <button className="toolbar-btn" title="Align right"><AlignRight size={14} /></button>
        <button className="toolbar-btn" title="Justify"><AlignJustify size={14} /></button>
        <button className="toolbar-btn" title="More">
          <span className="toolbar-more-text">...</span>
          <ChevronDown size={10} />
        </button>
      </div>

      <div className="toolbar-spacer" />

      <div className="toolbar-group">
        <button className="btn btn-preview" onClick={onPreview}>
          <Eye size={14} />
          Preview
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
