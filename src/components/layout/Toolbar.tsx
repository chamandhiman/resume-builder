import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  createPortal,
} from 'react-dom';
import {
  Undo, Redo, ZoomIn, ZoomOut, Maximize2, Type,
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  AlignJustify, ChevronDown, Eye, Trash2, Palette
} from 'lucide-react';
import { useActiveEditable, getLastActiveBlockId, getActiveEditableElement } from '../../hooks/useActiveEditable';
import { useResume } from '../../hooks/useResume';
import { ResumeBlockType } from '../../types';
import { fontRegistry, loadFont } from '../../services/fontRegistry';
import { getFontCss } from '../../config/fonts';
import { applyTextStyle, applyBlockStyle, normalizeRichTextDOM, getComputedStyleValues } from '../../utils/applyTextStyle';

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

const FONT_SIZES = [10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48];

const TEXT_COLORS = [
  { label: 'Default / Inherit', value: 'inherit' },
  { label: 'Black', value: '#000000' },
  { label: 'Neon Yellow', value: '#E8FF5A' },
  { label: 'Blue', value: '#3B82F6' },
  { label: 'Purple', value: '#8B5CF6' },
  { label: 'Pink', value: '#EC4899' },
  { label: 'Green', value: '#10B981' },
  { label: 'Orange', value: '#F97316' },
  { label: 'Red', value: '#EF4444' },
];

const TEXT_STYLES: { label: string; type: ResumeBlockType; style: Record<string, string | number> }[] = [
  { label: 'Heading 1', type: 'heading', style: { fontSize: 24, fontWeight: '700', color: '#1a1a1a', marginTop: 18, marginBottom: 6 } },
  { label: 'Heading 2', type: 'heading', style: { fontSize: 18, fontWeight: '700', color: '#1a1a1a', marginTop: 14, marginBottom: 4 } },
  { label: 'Heading 3', type: 'heading', style: { fontSize: 14, fontWeight: '600', color: '#1a1a1a', marginTop: 10, marginBottom: 4 } },
  { label: 'Subtitle', type: 'paragraph', style: { fontSize: 13, fontWeight: '500', color: '#666666', lineHeight: 1.5 } },
  { label: 'Small Text', type: 'paragraph', style: { fontSize: 10, color: '#777777', lineHeight: 1.5 } },
  { label: 'Caption', type: 'paragraph', style: { fontSize: 9, color: '#999999', lineHeight: 1.4 } },
];

const Toolbar: React.FC<Props> = ({ zoom, setZoom, onUndo, onRedo, canUndo, canRedo, onPreview, onFit }) => {
  const { updateBlock, deleteBlock, updateBlockStyle, blocks } = useResume();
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
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [colorPickerPos, setColorPickerPos] = useState<{ top: number; left: number } | null>(null);
  const [showTextStyleDropdown, setShowTextStyleDropdown] = useState(false);
  const [textStyleDropdownPos, setTextStyleDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [customColor, setCustomColor] = useState('#000000');
  const savedRangeRef = useRef<Range | null>(null);
  const savedElementRef = useRef<HTMLElement | null>(null);
  const toolbarActionRef = useRef(false);
  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;
  const colorPickerRef = useRef<HTMLDivElement | null>(null);
  const colorButtonRef = useRef<HTMLButtonElement | null>(null);
  const textStyleButtonRef = useRef<HTMLButtonElement | null>(null);
  const textStyleDropdownRef = useRef<HTMLDivElement | null>(null);
  const { triggerSave } = useActiveEditable(() => {});
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHideTimer = () => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const scheduleHideColorPicker = () => {
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      setShowColorPicker(false);
      hideTimerRef.current = null;
    }, 200);
  };

  const scheduleHideTextStyleDropdown = () => {
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      setShowTextStyleDropdown(false);
      hideTimerRef.current = null;
    }, 200);
  };

  const changeZoom = useCallback((delta: number) => setZoom(Math.max(0.3, Math.min(2, +(zoom + delta).toFixed(2)))), [zoom, setZoom]);

  const syncActiveFormats = useCallback(() => {
    const el = getActiveEditableElement();
    if (!el) return;
    const values = getComputedStyleValues(el as HTMLElement);
    setActiveFormats({
      bold: values.fontWeight === '700' || values.fontWeight === 'bold',
      italic: values.fontStyle === 'italic',
      underline: values.textDecoration?.includes('underline') || false,
      alignLeft: values.textAlign === 'left' || !values.textAlign,
      alignCenter: values.textAlign === 'center',
      alignRight: values.textAlign === 'right',
      justify: values.textAlign === 'justify',
    });
  }, []);

  const getCurrentBlockId = useCallback((): string | null => {
    const fromActive = getLastActiveBlockId();
    if (fromActive) return fromActive;
    const el = getActiveEditableElement();
    if (!el) return null;
    let node: Node | null = el;
    while (node && node !== document.body) {
      if (node.nodeType === 1 && (node as HTMLElement).hasAttribute('data-block-id')) {
        return (node as HTMLElement).getAttribute('data-block-id');
      }
      node = node.parentNode || null;
    }
    return null;
  }, []);

  const syncFontState = useCallback(() => {
    if (toolbarActionRef.current) return;
    const el = getActiveEditableElement();
    if (!el) return;
    const values = getComputedStyleValues(el as HTMLElement);
    const family = values.fontFamily?.replace(/['"]/g, '').split(',')[0].trim();
    const size = parseInt(values.fontSize || '0', 10);
    const registeredFont = fontRegistry.find((f) => f.family === family);
    if (registeredFont) {
      setFontFamily(family);
    }
    if (Number.isFinite(size)) {
      setFontSize(size);
    }
  }, []);

  const getCurrentBlockType = useCallback((): string => {
    const el = getActiveEditableElement();
    if (!el) return 'paragraph';
    let node: Node | null = el;
    while (node && node !== document.body) {
      if (node.nodeType === 1) {
        const tag = (node as HTMLElement).tagName.toLowerCase();
        if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') {
          return 'heading';
        }
        if (tag === 'p' || tag === 'div' || tag === 'span') {
          return 'paragraph';
        }
      }
      node = node.parentNode || null;
    }
    return 'paragraph';
  }, []);

  const saveSelection = useCallback(() => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
      savedElementRef.current = getActiveEditableElement() as HTMLElement | null;
    }
  }, []);

  const restoreSelection = useCallback(() => {
    if (!savedRangeRef.current) return;
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(savedRangeRef.current);
    if (savedElementRef.current) {
      try {
        (savedElementRef.current as HTMLElement).focus();
      } catch {}
    }
    savedRangeRef.current = null;
    savedElementRef.current = null;
  }, []);

  const ensureEditableParent = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    let node: Node | null = sel.getRangeAt(0).commonAncestorContainer;
    while (node && node !== document.body) {
      if (node.nodeType === 1 && (node as HTMLElement).isContentEditable) {
        try {
          (node as HTMLElement).focus();
        } catch {}
        return;
      }
      const parent: Node | null = node.parentNode || null;
      node = parent;
    }
  };

  const applyInlineFormat = (command: string, value?: string) => {
    restoreSelection();
    ensureEditableParent();
    if (command === 'bold') {
      applyTextStyle('fontWeight', '700');
    } else if (command === 'italic') {
      applyTextStyle('fontStyle', 'italic');
    } else if (command === 'underline') {
      applyTextStyle('textDecoration', 'underline');
    } else if (command === 'foreColor' && value) {
      applyTextStyle('color', value);
    } else if (command === 'fontName' && value) {
      applyTextStyle('fontFamily', value);
    } else if (command === 'fontSize' && value) {
      applyTextStyle('fontSize', value);
    }
    const el = getActiveEditableElement();
    if (el) {
      triggerSave(el);
    }
    syncActiveFormats();
  };

  const handleBold = useCallback(() => {
    saveSelection();
    applyInlineFormat('bold');
  }, [applyInlineFormat, saveSelection]);

  const handleItalic = useCallback(() => {
    saveSelection();
    applyInlineFormat('italic');
  }, [applyInlineFormat, saveSelection]);

  const handleUnderline = useCallback(() => {
    saveSelection();
    applyInlineFormat('underline');
  }, [applyInlineFormat, saveSelection]);

  const handleAlign = useCallback((command: string) => {
    saveSelection();
    restoreSelection();
    ensureEditableParent();
    const alignMap: Record<string, string> = {
      'justifyLeft': 'left',
      'justifyCenter': 'center',
      'justifyRight': 'right',
      'justifyFull': 'justify',
    };
    const align = alignMap[command] || 'left';
    applyBlockStyle('textAlign', align);
    const el = getActiveEditableElement();
    if (el) {
      triggerSave(el);
    }
    syncActiveFormats();
  }, [saveSelection, restoreSelection, ensureEditableParent, triggerSave, syncActiveFormats]);

  const handleColorToggle = useCallback(() => {
    saveSelection();
    setShowColorPicker((prev) => {
      if (!prev) {
        setColorPickerPos(null);
      }
      return !prev;
    });
    setShowTextStyleDropdown(false);
  }, [saveSelection]);

  const handleColorSelect = useCallback((color: string) => {
    restoreSelection();
    ensureEditableParent();
    const blockId = getCurrentBlockId();
    if (blockId && color === 'inherit') {
      updateBlockStyle(blockId, { color: 'inherit' });
    } else if (blockId) {
      updateBlockStyle(blockId, { color });
    }
    if (color !== 'inherit') {
      applyTextStyle('color', color);
    }
    const el = getActiveEditableElement();
    if (el) {
      triggerSave(el);
    }
    setShowColorPicker(false);
    syncActiveFormats();
  }, [restoreSelection, ensureEditableParent, getCurrentBlockId, updateBlockStyle, triggerSave, syncActiveFormats]);

  const handleCustomColorChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setCustomColor(color);
    restoreSelection();
    ensureEditableParent();
    const blockId = getCurrentBlockId();
    if (blockId) {
      updateBlockStyle(blockId, { color });
    }
    applyTextStyle('color', color);
    const el = getActiveEditableElement();
    if (el) {
      triggerSave(el);
    }
    syncActiveFormats();
  }, [restoreSelection, ensureEditableParent, getCurrentBlockId, updateBlockStyle, triggerSave, syncActiveFormats]);

  const handleTextStyleToggle = useCallback(() => {
    saveSelection();
    setShowTextStyleDropdown((prev) => !prev);
    setShowColorPicker(false);
  }, [saveSelection]);

  const handleTextStyleSelect = useCallback((styleOption: typeof TEXT_STYLES[0]) => {
    restoreSelection();
    const blockId = getCurrentBlockId();
    if (!blockId) return;
    updateBlock(blockId, {
      type: styleOption.type,
      style: styleOption.style,
    });
    setShowTextStyleDropdown(false);
  }, [restoreSelection, getCurrentBlockId, updateBlock]);

  const handleFontMouseDown = (e: React.MouseEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    saveSelection();
  };

  const handleFontChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const font = e.target.value;
    toolbarActionRef.current = true;
    try {
      setFontFamily(font);
      restoreSelection();
      const blockId = getCurrentBlockId();
      if (!blockId) return;
      updateBlockStyle(blockId, { fontFamily: getFontCss(font) });
      try {
        await loadFont(font);
      } catch {}
      ensureEditableParent();
      applyTextStyle('fontFamily', getFontCss(font));
      const el = getActiveEditableElement();
      if (el) {
        triggerSave(el);
      }
      syncActiveFormats();
    } finally {
      toolbarActionRef.current = false;
    }
  };

  const handleSizeMouseDown = (e: React.MouseEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    saveSelection();
  };

  const handleSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const size = parseInt(e.target.value, 10);
    toolbarActionRef.current = true;
    try {
      setFontSize(size);
      restoreSelection();
      const blockId = getCurrentBlockId();
      if (!blockId) return;
      updateBlockStyle(blockId, { fontSize: size });
      ensureEditableParent();
      applyTextStyle('fontSize', `${size}px`);
      const el = getActiveEditableElement();
      if (el) {
        triggerSave(el);
      }
      syncActiveFormats();
    } finally {
      toolbarActionRef.current = false;
    }
  };

  const handleDeleteSelection = useCallback(() => {
    saveSelection();
    restoreSelection();
    ensureEditableParent();
    document.execCommand('delete', false, undefined);
    const el = getActiveEditableElement();
    if (el) {
      triggerSave(el);
    }
    syncActiveFormats();
  }, [saveSelection, restoreSelection, ensureEditableParent, triggerSave, syncActiveFormats]);

  const handleDeleteBlock = useCallback(() => {
    const blockId = getCurrentBlockId();
    if (blockId) {
      deleteBlock(blockId);
    }
  }, [getCurrentBlockId, deleteBlock]);

  useEffect(() => {
    function onSelectionChange() {
      syncActiveFormats();
      syncFontState();
    }
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, [syncActiveFormats, syncFontState]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!showColorPicker) return;
      const target = e.target as Node;
      if (colorPickerRef.current && colorPickerRef.current.contains(target)) return;
      if (colorButtonRef.current && colorButtonRef.current.contains(target)) return;
      setShowColorPicker(false);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setShowColorPicker(false);
        setShowTextStyleDropdown(false);
      }
    }

    function updatePosition() {
      if (!showColorPicker || !colorButtonRef.current) return;
      const rect = colorButtonRef.current.getBoundingClientRect();
      const pickerWidth = 200;
      const pickerHeight = 320;

      let top = rect.bottom + 2;
      let left = rect.left;

      if (top + pickerHeight > window.innerHeight) {
        top = rect.top - pickerHeight - 2;
      }
      if (left + pickerWidth > window.innerWidth) {
        left = window.innerWidth - pickerWidth - 12;
      }
      if (left < 8) {
        left = 8;
      }

      setColorPickerPos({ top, left });
    }

    if (showColorPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      updatePosition();
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [showColorPicker]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!showTextStyleDropdown) return;
      const target = e.target as Node;
      if (textStyleDropdownRef.current && textStyleDropdownRef.current.contains(target)) return;
      if (textStyleButtonRef.current && textStyleButtonRef.current.contains(target)) return;
      setShowTextStyleDropdown(false);
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setShowTextStyleDropdown(false);
      }
    }

    function updatePosition() {
      if (!showTextStyleDropdown || !textStyleButtonRef.current) return;
      const rect = textStyleButtonRef.current.getBoundingClientRect();
      const dropdownWidth = 160;
      const dropdownHeight = 240;

      let top = rect.bottom + 2;
      let left = rect.left;

      if (top + dropdownHeight > window.innerHeight) {
        top = rect.top - dropdownHeight - 2;
      }
      if (left + dropdownWidth > window.innerWidth) {
        left = window.innerWidth - dropdownWidth - 12;
      }
      if (left < 8) {
        left = 8;
      }

      setTextStyleDropdownPos({ top, left });
    }

    if (showTextStyleDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      updatePosition();
      window.addEventListener('scroll', updatePosition, true);
      window.addEventListener('resize', updatePosition);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [showTextStyleDropdown]);

  const currentBlockType = getCurrentBlockType();
  const currentTextStyle = TEXT_STYLES.find(s => s.type === currentBlockType) || TEXT_STYLES[0];

  return (
    <div
      className="toolbar"
      onMouseEnter={clearHideTimer}
      onMouseLeave={(e) => {
        const related = e.relatedTarget as Node | null;
        if (related && (
          (colorPickerRef.current && colorPickerRef.current.contains(related)) ||
          (textStyleDropdownRef.current && textStyleDropdownRef.current.contains(related))
        )) {
          return;
        }
        if (showColorPicker) scheduleHideColorPicker();
        if (showTextStyleDropdown) scheduleHideTextStyleDropdown();
      }}
    >
      <div className="toolbar-group">
        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); onUndo(); }} title="Undo" disabled={!canUndo}>
          <Undo size={15} />
        </button>
        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); onRedo(); }} title="Redo" disabled={!canRedo}>
          <Redo size={15} />
        </button>

        <div className="toolbar-separator" />

        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); changeZoom(-0.1); }} title="Zoom out">
          <ZoomOut size={14} />
        </button>
        <div className="zoom-value">{Math.round(zoom * 100)}%</div>
        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); changeZoom(0.1); }} title="Zoom in">
          <ZoomIn size={14} />
        </button>
        <button className="toolbar-btn" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); onFit(); }} title="Fit to screen">
          <Maximize2 size={14} />
        </button>
      </div>

      <div className="toolbar-group">
        <div className="toolbar-select-wrap">
          <select
            className="toolbar-select"
            value={fontFamily}
            onChange={handleFontChange}
            onMouseDown={handleFontMouseDown}
            aria-label="Font family"
          >
            {fontRegistry.map((font) => (
              <option key={font.id} value={font.family}>
                {font.family}
              </option>
            ))}
          </select>
        </div>
        <div className="toolbar-select-wrap">
          <select
            className="toolbar-select"
            value={fontSize}
            onChange={handleSizeChange}
            onMouseDown={handleSizeMouseDown}
            aria-label="Font size"
          >
            {FONT_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="toolbar-separator" />

        <button
          className={`toolbar-btn ${activeFormats.bold ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleBold(); }}
          title="Bold"
          aria-label="Bold"
        >
          <Bold size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.italic ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleItalic(); }}
          title="Italic"
          aria-label="Italic"
        >
          <Italic size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.underline ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleUnderline(); }}
          title="Underline"
          aria-label="Underline"
        >
          <Underline size={14} />
        </button>

        <div className="toolbar-select-wrap">
          <button
            ref={colorButtonRef}
            className="toolbar-btn toolbar-text-color"
            onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleColorToggle(); }}
            onMouseEnter={() => clearHideTimer()}
            onMouseLeave={(e) => {
              const related = e.relatedTarget as Node | null;
              if (related && colorPickerRef.current && colorPickerRef.current.contains(related)) return;
              if (showColorPicker) scheduleHideColorPicker();
            }}
            title="Text color"
            aria-label="Text color"
          >
            <Type size={14} />
            <span className="toolbar-text-color-indicator" />
          </button>
        </div>

        <div className="toolbar-separator" />

        <button
          className={`toolbar-btn ${activeFormats.alignLeft ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleAlign('justifyLeft'); }}
          title="Align left"
          aria-label="Align left"
        >
          <AlignLeft size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.alignCenter ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleAlign('justifyCenter'); }}
          title="Align center"
          aria-label="Align center"
        >
          <AlignCenter size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.alignRight ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleAlign('justifyRight'); }}
          title="Align right"
          aria-label="Align right"
        >
          <AlignRight size={14} />
        </button>
        <button
          className={`toolbar-btn ${activeFormats.justify ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleAlign('justifyFull'); }}
          title="Justify"
          aria-label="Justify"
        >
          <AlignJustify size={14} />
        </button>

        <div className="toolbar-select-wrap" style={{ position: 'relative' }}>
          <button
            ref={textStyleButtonRef}
            className="toolbar-btn"
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleTextStyleToggle();
            }}
            onMouseEnter={() => clearHideTimer()}
            onMouseLeave={(e) => {
              const related = e.relatedTarget as Node | null;
              if (related && textStyleDropdownRef.current && textStyleDropdownRef.current.contains(related)) return;
              if (showTextStyleDropdown) scheduleHideTextStyleDropdown();
            }}
            title="Text style"
            aria-label="Text style"
          >
            <span style={{ fontSize: '12px', fontWeight: '700' }}>T</span>
            <ChevronDown size={10} />
          </button>
          {showTextStyleDropdown && textStyleDropdownPos && createPortal(
            <div
              ref={textStyleDropdownRef}
              className="toolbar-text-style-dropdown"
              onMouseEnter={() => clearHideTimer()}
              onMouseLeave={(e) => {
                const related = e.relatedTarget as Node | null;
                if (related && textStyleButtonRef.current && textStyleButtonRef.current.contains(related)) return;
                scheduleHideTextStyleDropdown();
              }}
              style={{
                position: 'fixed',
                top: textStyleDropdownPos.top,
                left: textStyleDropdownPos.left,
                zIndex: 100001,
              }}
            >
               {TEXT_STYLES.map((styleOption) => (
                <button
                  key={styleOption.label}
                  className={`toolbar-text-style-option ${currentTextStyle.label === styleOption.label ? 'active' : ''}`}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    handleTextStyleSelect(styleOption);
                  }}
                >
                  {styleOption.label}
                </button>
              ))}
            </div>,
            document.body
          )}
        </div>

        <div className="toolbar-separator" />

        <button
          className="toolbar-btn"
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteBlock(); }}
          title="Delete block"
          aria-label="Delete block"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="toolbar-spacer" />

      <div className="toolbar-group">
        <button className="btn btn-preview" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); onPreview(); }}>
          <Eye size={14} />
          Preview
        </button>
      </div>

      {showColorPicker && colorPickerPos && createPortal(
        <div
          ref={colorPickerRef}
          className="toolbar-color-picker"
          onMouseEnter={() => clearHideTimer()}
          onMouseLeave={(e) => {
            const related = e.relatedTarget as Node | null;
            if (related && colorButtonRef.current && colorButtonRef.current.contains(related)) return;
            scheduleHideColorPicker();
          }}
          style={{
            position: 'fixed',
            top: colorPickerPos.top,
            left: colorPickerPos.left,
            zIndex: 100000,
          }}
        >
          {TEXT_COLORS.map((c) => (
            <button
              key={c.value}
              className="toolbar-color-option"
              style={{ color: c.value === 'inherit' ? '#666' : c.value }}
              onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); handleColorSelect(c.value); }}
              title={c.label}
            >
              <span
                className="toolbar-color-swatch"
                style={{
                  background: c.value === 'inherit' ? 'linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%), linear-gradient(45deg, #ccc 25%, transparent 25%, transparent 75%, #ccc 75%)' : c.value,
                  backgroundSize: c.value === 'inherit' ? '8px 8px' : 'auto',
                  backgroundPosition: c.value === 'inherit' ? '0 0, 4px 4px' : 'auto',
                  border: c.value === 'inherit' || c.value === '#000000' ? '1px solid #777' : '1px solid transparent',
                }}
              />
              {c.label}
            </button>
          ))}
          <div style={{ borderTop: '1px solid #e5e7eb', margin: '4px 0', paddingTop: 4 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 12, color: '#1a1a1a' }}>
              <Palette size={14} />
              Custom Color
              <input
                type="color"
                value={customColor}
                onChange={handleCustomColorChange}
                onMouseDown={(e) => e.stopPropagation()}
                style={{ width: 32, height: 24, border: '1px solid #e5e7eb', borderRadius: 4, cursor: 'pointer' }}
              />
            </label>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Toolbar;