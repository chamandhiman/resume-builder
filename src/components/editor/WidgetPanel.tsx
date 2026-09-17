import React, { useState, memo, useMemo, useRef, useCallback } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Search, ChevronLeft, ChevronRight, Plus, Type, FileText, List, ListOrdered, Minus, Square, Briefcase, GraduationCap, Wrench, FolderOpen, Award, Languages, User, Mail, Image, Link, Table, X } from 'lucide-react';
import { useResume } from '../../hooks/useResume';
import { ResumeBlockType, generateId } from '../../types';
import { headingBlock, paragraphBlock, bulletBlock, dividerBlock, spacerBlock, customSectionBlock, tableBlock } from '../../services/resumeBlocks';
import { useEditor } from '../../context/EditorContext';
import { useCanvasDnD } from '../../context/CanvasDnDContext';
import { getAllWidgetDefinitions, getDefaultVariant, getWidgetDefinition, getWidgetVariant, type WidgetDefinition, type WidgetVariant } from '../../config/widgetRegistry';
import VariantPreviewPopover from './VariantPreviewPopover';

/* ------------------------------------------------------------------ */
/*  Icons for basic content widgets (not in registry)                 */
/* ------------------------------------------------------------------ */
const BASIC_ICONS: Record<string, React.ReactNode> = {
  heading: <Type size={14} />,
  paragraph: <FileText size={14} />,
  'bullet-list': <List size={14} />,
  'numbered-list': <ListOrdered size={14} />,
  divider: <Minus size={14} />,
  spacer: <Square size={14} />,
  table: <Table size={14} />,
  'custom-section': <User size={14} />,
  summary: <FileText size={14} />,
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
const VARIANT_PREVIEW_CACHE: Record<string, React.FC<{ label?: string }>> = {};
function getVariantPreview(type: string, variantId: string): React.FC<{ label?: string }> | null {
  const key = `${type}:${variantId}`;
  if (VARIANT_PREVIEW_CACHE[key]) return VARIANT_PREVIEW_CACHE[key];
  const def = getWidgetDefinition(type);
  if (!def) return null;
  const variant = def.variants.find((v) => v.id === variantId);
  if (!variant) return null;
  const PreviewComponent = variant.preview;
  VARIANT_PREVIEW_CACHE[key] = PreviewComponent;
  return PreviewComponent;
}

/* ------------------------------------------------------------------ */
/*  Draggable Compact Variant Row                                      */
/* ------------------------------------------------------------------ */
interface VariantRowProps {
  type: ResumeBlockType;
  variant: WidgetVariant;
  onAdd: (type: ResumeBlockType, variantId: string) => void;
  onHover: (type: ResumeBlockType, variantId: string) => void;
  onLeave: () => void;
  isHovered: boolean;
}

const VariantRow: React.FC<VariantRowProps> = memo(({ type, variant, onAdd, onHover, onLeave, isHovered }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `widget-${type}::${variant.id}`,
    data: { type: 'widget', widgetType: type, variantId: variant.id },
  });

  const handleClick = () => onAdd(type, variant.id);
  const nodeRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={(el) => {
        setNodeRef(el);
        nodeRef.current = el;
      }}
      {...attributes}
      {...listeners}
      onMouseEnter={() => onHover(type, variant.id)}
      onMouseLeave={onLeave}
      style={{ opacity: isDragging ? 0.5 : 1, cursor: 'grab' }}
      title={`Drag to add: ${variant.name}`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        className={`widget-variant-row ${isHovered ? 'widget-variant-row--active' : ''}`}
      >
        <span className="widget-variant-row-name">{variant.name}</span>
        <span className="widget-variant-row-arrow">›</span>
      </div>
      {isHovered && (
        <VariantPreviewPopover
          type={type}
          variantId={variant.id}
          anchorRef={nodeRef}
          onClose={onLeave}
        />
      )}
    </div>
  );
});

VariantRow.displayName = 'VariantRow';

interface BasicItemRowProps {
  basic: { type: ResumeBlockType; label: string; icon: string };
  onAdd: (type: ResumeBlockType) => void;
}

const BasicItemRow: React.FC<BasicItemRowProps> = memo(({ basic, onAdd }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `widget-${basic.type}::basic`,
    data: { type: 'widget', widgetType: basic.type, variantId: undefined },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{ opacity: isDragging ? 0.5 : 1, cursor: 'grab' }}
      title={`Drag to add: ${basic.label}`}
    >
      <button
        type="button"
        className="widget-category-row"
        onClick={(e) => { e.stopPropagation(); onAdd(basic.type); }}
      >
        <span className="widget-category-icon">{BASIC_ICONS[basic.type] || basic.icon}</span>
        <div className="widget-category-info">
          <span className="widget-category-name">{basic.label}</span>
          <span className="widget-category-count">Basic</span>
        </div>
      </button>
    </div>
  );
});

BasicItemRow.displayName = 'BasicItemRow';

/* ------------------------------------------------------------------ */
/*  Widget Panel                                                       */
/* ------------------------------------------------------------------ */
interface WidgetPanelProps {
  isMobileSheet?: boolean;
  onMobileClose?: () => void;
}

const WidgetPanel: React.FC<WidgetPanelProps> = ({ isMobileSheet = false, onMobileClose }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [view, setView] = useState<'categories' | 'variants'>('categories');
  const [selectedType, setSelectedType] = useState<ResumeBlockType | null>(null);
  const [search, setSearch] = useState('');
  const [hoveredVariant, setHoveredVariant] = useState<{ type: string; variantId: string } | null>(null);
  const hoverTimeoutRef = useRef<number | null>(null);
  const { addBlockAfter, blocks } = useResume();
  const { selectNode } = useEditor();
  const { insertionTargetId, insertionPosition, insertWidgetAt } = useCanvasDnD();

  const registryDefinitions = useMemo(() => getAllWidgetDefinitions(), []);

  const basicItems = useMemo(() => [
    { label: 'Heading', icon: 'H', type: 'heading' as ResumeBlockType, create: () => headingBlock('New Heading') },
    { label: 'Paragraph', icon: '¶', type: 'paragraph' as ResumeBlockType, create: () => paragraphBlock('Add your text here. Click to edit.') },
    { label: 'Bullet List', icon: '•', type: 'bullet-list' as ResumeBlockType, create: () => bulletBlock('First bullet item') },
    { label: 'Numbered List', icon: '1.', type: 'numbered-list' as ResumeBlockType, create: () => ({ id: generateId('blk'), type: 'numbered-list' as ResumeBlockType, content: ['First item', 'Second item', 'Third item'], style: {} }) },
    { label: 'Divider', icon: '—', type: 'divider' as ResumeBlockType, create: () => dividerBlock() },
    { label: 'Spacer', icon: '□', type: 'spacer' as ResumeBlockType, create: () => spacerBlock(16) },
    { label: 'Table', icon: '▦', type: 'table' as ResumeBlockType, create: () => tableBlock() },
    { label: 'About Me', icon: 'A', type: 'custom-section' as ResumeBlockType, create: () => customSectionBlock('About Me', [{ id: generateId('item'), content: 'Add your professional summary here.' }]) },
    { label: 'Summary', icon: 'S', type: 'summary' as ResumeBlockType, create: () => ({ id: generateId('blk'), type: 'summary' as ResumeBlockType, content: { title: 'Summary', text: 'Add your summary here.' }, style: {} }) },
  ], []);

  const categories = useMemo(() => {
    const map = new Map<string, { label: string; icon: string; items: WidgetDefinition[] }>();
    for (const def of registryDefinitions) {
      if (!map.has(def.category)) map.set(def.category, { label: def.category, icon: def.icon, items: [] });
      map.get(def.category)!.items.push(def);
    }
    let cats = Array.from(map.entries()).map(([label, data]) => ({ label, icon: data.icon, items: data.items }));
    if (!cats.some((c) => c.label === 'Content')) {
      cats.push({ label: 'Content', icon: '', items: [] as WidgetDefinition[] });
    }
    return cats;
  }, [registryDefinitions]);

  const filteredCategories = useMemo(() => {
    if (!search.trim()) return categories;
    const q = search.toLowerCase();
    return categories
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => item.label.toLowerCase().includes(q) || item.description?.toLowerCase().includes(q)),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, search]);

  const selectedDef = selectedType ? getWidgetDefinition(selectedType) : null;

  const handleAddWidget = (type: ResumeBlockType, variantId?: string) => {
    let newBlock: any;
    const def = getWidgetDefinition(type);
    if (def && variantId) {
      newBlock = def.createDefaultBlock(variantId);
    } else {
      const basic = basicItems.find((b) => b.type === type);
      if (basic) {
        newBlock = basic.create();
      } else {
        return;
      }
    }

    if (insertionTargetId && insertionPosition) {
      insertWidgetAt(type, insertionTargetId, insertionPosition, undefined, variantId, newBlock);
    } else {
      const afterId = blocks.length > 0 ? blocks[blocks.length - 1].id : 'start';
      addBlockAfter(afterId, newBlock);
    }
    setTimeout(() => {
      selectNode(`block-${newBlock.id}`, newBlock.type, newBlock.id);
    }, 50);
    if (isMobileSheet && onMobileClose) {
      onMobileClose();
    }
  };

  const openCategory = (type: ResumeBlockType) => {
    setSelectedType(type);
    setView('variants');
    setHoveredVariant(null);
  };

  const backToCategories = () => {
    setView('categories');
    setSelectedType(null);
    setHoveredVariant(null);
  };

  const handleVariantHover = useCallback((type: ResumeBlockType, variantId: string) => {
    if (hoverTimeoutRef.current) window.clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = window.setTimeout(() => {
      setHoveredVariant({ type, variantId });
    }, 120);
  }, []);

  const handleVariantLeave = useCallback(() => {
    if (hoverTimeoutRef.current) window.clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = window.setTimeout(() => {
      setHoveredVariant(null);
    }, 180);
  }, []);

  if (!isOpen && !isMobileSheet) {
    return (
      <div className="widget-toggle">
        <button type="button" onClick={() => setIsOpen(true)} className="widget-toggle-btn" title="Open widgets">
          <Plus size={18} />
        </button>
      </div>
    );
  }

  const sheetContent = (
    <>
      {/* Header */}
      <div className="widget-panel-header">
        <span className="widget-panel-title">Widgets</span>
        <button type="button" onClick={() => { setIsOpen(false); if (onMobileClose) onMobileClose(); }} className="widget-panel-close" title="Close panel">×</button>
      </div>

      {/* Search */}
      <div className="widget-panel-search">
        <Search size={14} className="widget-search-icon" />
        <input
          type="text"
          placeholder="Search widgets..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="widget-search-input"
        />
      </div>

      {/* Categories View */}
      {view === 'categories' && (
        <div className="widget-panel-body">
          {filteredCategories.map((category) => {
            const isContent = category.label === 'Content';
            return (
              <div key={category.label} className="widget-category-group">
                {!isContent && <div className="widget-category-label">{category.label}</div>}
                {category.items.map((def) => {
                  const variantCount = def.variants.length;
                  return (
                    <button
                      key={def.type}
                      type="button"
                      className="widget-category-row"
                      onClick={() => openCategory(def.type)}
                    >
                      <span className="widget-category-icon">{def.icon}</span>
                      <div className="widget-category-info">
                        <span className="widget-category-name">{def.label}</span>
                        <span className="widget-category-count">{variantCount} design{variantCount !== 1 ? 's' : ''}</span>
                      </div>
                      <ChevronRight size={14} className="widget-category-chevron" />
                    </button>
                  );
                })}
                {isContent && basicItems.map((basic) => (
                  <BasicItemRow key={basic.type} basic={basic} onAdd={handleAddWidget} />
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Variants View */}
      {view === 'variants' && selectedDef && (
        <div className="widget-panel-body">
          <button type="button" className="widget-back-button" onClick={backToCategories}>
            <ChevronLeft size={14} />
            <span>Back</span>
          </button>
          <div className="widget-variant-header">
            <span className="widget-variant-title">{selectedDef.label}</span>
            <span className="widget-variant-subtitle">Choose a design</span>
          </div>
          <div className="widget-variant-list">
            {selectedDef.variants.map((variant) => {
              const isHovered = hoveredVariant?.type === selectedDef.type && hoveredVariant?.variantId === variant.id;
              const anchorRef = useRef<HTMLDivElement | null>(null);

              return (
                <div
                  key={variant.id}
                  ref={(el) => { anchorRef.current = el; }}
                  onMouseEnter={() => handleVariantHover(selectedDef.type, variant.id)}
                  onMouseLeave={handleVariantLeave}
                >
                  <button
                    type="button"
                    className={`widget-variant-row ${isHovered ? 'widget-variant-row--active' : ''}`}
                    onClick={() => {
                      handleAddWidget(selectedDef.type, variant.id);
                    }}
                  >
                    <span className="widget-variant-row-name">{variant.name}</span>
                    <span className="widget-variant-row-arrow">›</span>
                  </button>
                  {isHovered && (
                    <VariantPreviewPopover
                      type={selectedDef.type}
                      variantId={variant.id}
                      anchorRef={anchorRef}
                      onClose={handleVariantLeave}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );

  if (isMobileSheet) {
    return (
      <>
        <div
          className={`mobile-bottom-sheet-overlay ${isMobileSheet ? 'open' : ''}`}
          onClick={onMobileClose}
          aria-hidden="true"
        />
        <div className={`mobile-bottom-sheet ${isMobileSheet ? 'open' : ''}`} role="dialog" aria-label="Widgets">
          <div className="mobile-bottom-sheet-handle" />
          <div className="mobile-bottom-sheet-header">
            <span className="mobile-bottom-sheet-title">Widgets</span>
            <button type="button" onClick={onMobileClose} className="mobile-bottom-sheet-close" aria-label="Close widgets">
              <X size={20} />
            </button>
          </div>
          <div className="mobile-bottom-sheet-body">
            {sheetContent}
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="widget-panel">
      {sheetContent}
    </div>
  );
};

export default WidgetPanel;
