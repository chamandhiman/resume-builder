import React, { useEffect, useRef, useState } from 'react';
import { ResumeBlock } from '../../types';
import EditableText from '../common/EditableText';
import { generateId } from '../../types';
import { useResume } from '../../hooks/useResume';
import { useEditor, EditorSelectedNode } from '../../context/EditorContext';
import { Copy, Plus, Linkedin, Github, Mail, Globe, Facebook, Instagram, Youtube, Twitter, Music2, MessageCircle, Send, FileText, Code2 } from 'lucide-react';
import { SOCIAL_PLATFORMS, getSocialPlatform } from '../../config/socialPlatforms';
import { getWidgetDefinition, getWidgetVariant, getDefaultVariant, toDescArray } from '../../config/widgetRegistry';

const SOCIAL_ICONS = {
  Linkedin,
  Github,
  Mail,
  Globe,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  Music2,
  MessageCircle,
  Send,
  FileText,
  Code2,
} as const;

interface BlockRendererProps {
  block: ResumeBlock;
}

const useFocusNewItem = () => {
  const prevItemsRef = useRef<{ blockId: string; items: any[] } | null>(null);

  const focusNewItem = (blockId: string, items: any[]) => {
    if (!prevItemsRef.current || prevItemsRef.current.blockId !== blockId) {
      prevItemsRef.current = { blockId, items };
      return;
    }
    const prevItems = prevItemsRef.current.items;
    if (items.length > prevItems.length) {
      const newIndex = items.length - 1;
      setTimeout(() => {
        const selectors = `[data-block-id="${blockId}"] [data-item-index="${newIndex}"] [contenteditable="true"]`;
        const el = document.querySelector(selectors) as HTMLElement | null;
        if (el) {
          el.focus();
          const range = document.createRange();
          range.selectNodeContents(el);
          const sel = window.getSelection();
          if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
      }, 50);
    }
    prevItemsRef.current = { blockId, items };
  };

  return focusNewItem;
};

export const getBlockLabel = (type: string): string => {
  const labels: Record<string, string> = {
    'heading': 'Heading',
    'paragraph': 'Paragraph',
    'summary': 'Summary',
    'bullet-list': 'Bullet List',
    'numbered-list': 'Numbered List',
    'divider': 'Divider',
    'spacer': 'Spacer',
    'experience': 'Experience',
    'education': 'Education',
    'skills': 'Skills',
    'projects': 'Projects',
    'certifications': 'Certifications',
    'languages': 'Languages',
    'custom-section': 'Custom Section',
    'personal-info': 'Personal Info',
    'profile': 'Profile',
    'contact': 'Contact',
    'profile-image': 'Profile Image',
    'social-links': 'Social Links',
    'table': 'Table',
  };
  return labels[type] || type;
};

export const Node: React.FC<{
  nodeId: string;
  nodeType: string;
  parentBlockId: string;
  selectedNode: EditorSelectedNode | null;
  onSelect: (nodeId: string, nodeType: string, parentBlockId: string) => void;
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onAdd?: () => void;
  deleteTooltip?: string;
  duplicateTooltip?: string;
  addTooltip?: string;
}> = ({ nodeId, nodeType, parentBlockId, selectedNode, onSelect, children, style, className, onClick, onDelete, onDuplicate, onAdd, deleteTooltip, duplicateTooltip, addTooltip }) => {
  const isSelected = selectedNode?.nodeId === nodeId;
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(nodeId, nodeType, parentBlockId);
    const contenteditable = (e.target as HTMLElement).closest('[contenteditable="true"]') as HTMLElement | null;
    if (contenteditable) {
      setTimeout(() => {
        contenteditable.focus();
      }, 0);
    }
  };

  const isBlockLevel = ['heading', 'paragraph', 'summary', 'bullet-list', 'numbered-list', 'divider', 'spacer', 'experience', 'education', 'skills', 'projects', 'certifications', 'languages', 'custom-section', 'personal-info', 'profile', 'contact', 'profile-image', 'social-links', 'table'].includes(nodeType);
  const showInlineControls = !isBlockLevel && (isSelected || selectedNode?.nodeId === nodeId) && (onDelete || onDuplicate || onAdd);
  const tooltip = deleteTooltip || (isBlockLevel ? `Delete ${getBlockLabel(nodeType)} block` : 'Delete selected element');

  return (
    <div
      data-node-id={nodeId}
      data-node-type={nodeType}
      data-parent-block-id={parentBlockId}
      data-selected={isSelected ? 'true' : undefined}
      className={className}
      style={{
        position: 'relative',
        ...(isSelected ? { outline: '1px solid rgba(99,102,241,0.45)', background: 'rgba(99,102,241,0.04)', borderRadius: 3 } : {}),
        ...style,
      }}
      onClick={handleClick}
    >
      {children}
      {showInlineControls && (
        <div className="editable-element-actions">
          {onAdd && (
            <button
              className="editable-element-action editable-element-add"
              onClick={(e) => { e.stopPropagation(); onAdd(); }}
              onMouseDown={(e) => e.preventDefault()}
              title={addTooltip || 'Add'}
            >
              <Plus size={12} />
            </button>
          )}
          {onDuplicate && (
            <button
              className="editable-element-action editable-element-duplicate"
              onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
              onMouseDown={(e) => e.preventDefault()}
              title={duplicateTooltip || 'Duplicate'}
            >
              <Copy size={12} />
            </button>
          )}
          {onDelete && (
            <button
              className="editable-element-delete"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              onMouseDown={(e) => e.preventDefault()}
              title={tooltip}
            >
              ×
            </button>
          )}
        </div>
      )}
    </div>
  );
};

function getVariantId(block: ResumeBlock): string {
  const raw = (block as any).variant || (block.style as any)?.variant || '';
  return raw;
}

export const renderVariantBlock = (block: ResumeBlock, props: any): React.ReactNode => {
  const variantId = getVariantId(block);
  if (!variantId) return null;
  const def = getWidgetDefinition(block.type);
  if (!def) return null;
  const variant = getWidgetVariant(block.type, variantId);
  if (!variant || !variant.render) return null;
  const VariantComponent = variant.render;
  return <VariantComponent block={block} {...props} />;
};

export const BlockRenderer: React.FC<BlockRendererProps> = ({ block }) => {
  const { updateBlock, updateBlockContent, addItemToBlock, updateItemInBlock, deleteItemFromBlock, deleteBlock, addBlockAfter, duplicateBlock, duplicateItemInBlock } = useResume();
  const { selectedNode, selectNode } = useEditor();
  const focusNewItem = useFocusNewItem();

  const showPlatformPickerState = useState(false);
  const showPlatformPicker = showPlatformPickerState[0];
  const setShowPlatformPicker = showPlatformPickerState[1];
  const pickerAboveState = useState(false);
  const pickerAbove = pickerAboveState[0];
  const setPickerAbove = pickerAboveState[1];
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const handleFieldClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const deleteBlockHandler = () => deleteBlock(block.id);
  const duplicateBlockHandler = () => duplicateBlock(block.id);
  const clearTitle = () => updateBlock(block.id, { ...(block as any), title: '' });
  const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
  const duplicateItem = (index: number) => () => {
    const items = Array.isArray(block.content) ? block.content as any[] : [];
    if (index >= 0 && index < items.length) {
      duplicateItemInBlock(block.id, index);
    }
  };
  const duplicateListItem = (index: number) => () => {
    const items = Array.isArray(block.content) ? [...(block.content as string[])] : [];
    const source = items[index];
    if (typeof source === 'string') {
      items.splice(index + 1, 0, source);
      updateBlockContent(block.id, items);
    }
  };
  const updateItem = (index: number, patch: Record<string, unknown>) => () => updateItemInBlock(block.id, index, patch);
  const clearField = (fieldName: string) => () => {
    const content = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
    updateBlock(block.id, { ...(block as any), content });
  };
  const clearItemField = (itemIndex: number, fieldName: string) => () => {
    const items = Array.isArray(block.content) ? block.content as any[] : [];
    if (itemIndex >= 0 && itemIndex < items.length) {
      updateItemInBlock(block.id, itemIndex, { ...items[itemIndex], [fieldName]: '' });
    }
  };
  const addNewItem = () => {
    const items = Array.isArray(block.content) ? block.content as any[] : [];
    let newItem: any;
    switch (block.type) {
      case 'experience':
        newItem = { id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] };
        break;
      case 'education':
        newItem = { id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' };
        break;
      case 'skills':
        newItem = { id: generateId('skill'), name: 'Skill Name', level: 3 };
        break;
      case 'projects':
        newItem = { id: generateId('proj'), name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' };
        break;
      case 'certifications':
        newItem = { id: generateId('cert'), name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' };
        break;
      case 'languages':
        newItem = { id: generateId('lang'), name: 'Language', proficiency: 'Fluent' };
        break;
      case 'custom-section':
        newItem = { id: generateId('item'), content: 'Add your content here.' };
        break;
      case 'social-links':
        newItem = { id: generateId('sl'), value: '' };
        break;
      default:
        return;
    }
    addItemToBlock(block.id, newItem);
    const newItems = [...items, newItem];
    focusNewItem(block.id, newItems);
  };

  const variantResult = renderVariantBlock(block, {
    updateBlock, updateBlockContent, addItemToBlock, updateItemInBlock,
    deleteItemFromBlock, deleteBlock, addBlockAfter, duplicateBlock,
    duplicateItemInBlock, selectedNode, selectNode,
  });
  if (variantResult) return variantResult;

  switch (block.type) {
    case 'heading': {
      const text = (block.content as string) || '';
      if (!text.trim()) return null;
      const baseStyle = { fontSize: 18, fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px', outline: 'none' } as React.CSSProperties;
      const mergedStyle = { ...baseStyle, ...(block.style || {}) };
      return (
        <Node nodeId={`block-${block.id}`} nodeType="heading" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <EditableText
            value={text}
            onChange={(v) => updateBlockContent(block.id, v)}
            tag="h2"
            style={mergedStyle}
            onEnter={() => {
              const sel = window.getSelection();
              const el = document.activeElement as HTMLElement | null;
              let splitIndex = text.length;
              if (el && sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).startContainer)) {
                const range = sel.getRangeAt(0);
                const preRange = range.cloneRange();
                preRange.selectNodeContents(el);
                preRange.setEnd(range.startContainer, range.startOffset);
                splitIndex = preRange.toString().length;
              }
              const before = text.slice(0, splitIndex);
              const after = text.slice(splitIndex);
              updateBlockContent(block.id, before);
              addBlockAfter(block.id, { id: '', type: 'paragraph', content: after, style: { fontSize: 12, color: '#333',  } });
            }}
            onBackspaceEmpty={() => deleteBlock(block.id)}
          />
        </Node>
      );
    }

    case 'paragraph': {
      const text = (block.content as string) || '';
      if (!text.trim()) return null;
      const baseStyle = { fontSize: 12, color: '#333', lineHeight: 'normal', margin: '0 0 8px', outline: 'none' } as React.CSSProperties;
      const mergedStyle = { ...baseStyle, ...(block.style || {}) };
      return (
        <Node nodeId={`block-${block.id}`} nodeType="paragraph" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <EditableText
            value={text}
            onChange={(v) => updateBlockContent(block.id, v)}
            tag="p"
            multiline
            style={mergedStyle}
            onEnter={() => {
              const sel = window.getSelection();
              const el = document.activeElement as HTMLElement | null;
              let splitIndex = text.length;
              if (el && sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).startContainer)) {
                const range = sel.getRangeAt(0);
                const preRange = range.cloneRange();
                preRange.selectNodeContents(el);
                preRange.setEnd(range.startContainer, range.startOffset);
                splitIndex = preRange.toString().length;
              }
              const before = text.slice(0, splitIndex);
              const after = text.slice(splitIndex);
              updateBlockContent(block.id, before);
              addBlockAfter(block.id, { id: '', type: 'paragraph', content: after, style: { fontSize: 12, color: '#333',  } });
            }}
            onBackspaceEmpty={() => deleteBlock(block.id)}
          />
        </Node>
      );
    }

    case 'summary': {
      const data = (block.content as any) || {};
      const title = data.title || 'About Me';
      const text = data.text || '';
      if (!text.trim()) return null;
      const baseStyle = { fontSize: 12, color: '#333', lineHeight: 'normal', margin: '0 0 8px', outline: 'none' } as React.CSSProperties;
      const mergedStyle = { ...baseStyle, ...(block.style || {}) };
      const titleColor = (block.style as any)?.color || '#1a1a1a';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="summary" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <Node nodeId={`summary-title-${block.id}`} nodeType="summary-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
            <EditableText
              value={title}
              onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, title: v } })}
              tag="h3"
              style={{ fontSize: 16, fontWeight: '700', color: titleColor, margin: '0 0 8px', outline: 'none' }}
            />
          </Node>
          <Node nodeId={`summary-text-${block.id}`} nodeType="summary-text" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
            <EditableText
              value={text}
              onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, text: v } })}
              tag="p"
              multiline
              style={mergedStyle}
              onEnter={() => {
                const sel = window.getSelection();
                const el = document.activeElement as HTMLElement | null;
                let splitIndex = text.length;
                if (el && sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).startContainer)) {
                  const range = sel.getRangeAt(0);
                  const preRange = range.cloneRange();
                  preRange.selectNodeContents(el);
                  preRange.setEnd(range.startContainer, range.startOffset);
                  splitIndex = preRange.toString().length;
                }
                const before = text.slice(0, splitIndex);
                const after = text.slice(splitIndex);
                updateBlock(block.id, { ...(block as any), content: { ...data, text: before } });
                addBlockAfter(block.id, { id: '', type: 'paragraph', content: after, style: { fontSize: 12, color: '#333',  } });
              }}
              onBackspaceEmpty={() => deleteBlock(block.id)}
            />
          </Node>
        </Node>
      );
    }

    case 'bullet-list': {
      const items = Array.isArray(block.content) ? (block.content as string[]) : [];
      const visibleItems = items.length === 0 ? [''] : items;

      const handleBulletEnter = (index: number) => () => {
        const currentItem = items[index] || '';
        if (currentItem.trim() === '') {
          if (items.length <= 1) {
            updateBlockContent(block.id, []);
          } else {
            const newItems = items.filter((_, i) => i !== index);
            updateBlockContent(block.id, newItems);
          }
          return;
        }
        const newItem = 'New bullet item';
        const newItems = [...items];
        newItems.splice(index + 1, 0, newItem);
        updateBlockContent(block.id, newItems);
        setTimeout(() => {
          const selectors = `[data-block-id="${block.id}"] [data-item-index="${index + 1}"] [contenteditable="true"]`;
          const el = document.querySelector(selectors) as HTMLElement | null;
          if (el) {
            el.focus();
            const range = document.createRange();
            range.selectNodeContents(el);
            const sel = window.getSelection();
            if (sel) {
              sel.removeAllRanges();
              sel.addRange(range);
            }
          }
        }, 50);
      };

      const handleBulletChange = (index: number, value: string) => {
        const trimmed = value.trim();
        if (trimmed === '') {
          const newItems = items.filter((_, i) => i !== index);
          updateBlockContent(block.id, newItems);
        } else {
          const newItems = [...items];
          newItems[index] = trimmed;
          updateBlockContent(block.id, newItems);
        }
      };

      return (
        <Node nodeId={`block-${block.id}`} nodeType="bullet-list" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <ul style={{ paddingLeft: 14, margin: '0 0 8px', listStyle: 'disc' }}>
            {visibleItems.map((item, idx) => (
              <li key={`${block.id}-bullet-${idx}`} data-item-index={idx} style={{ fontSize: 12, color: '#333', marginBottom: 0, paddingRight: 8 }}>
                 <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <Node
                  nodeId={`bullet-${block.id}-${idx}`}
                  nodeType="bullet-item"
                  parentBlockId={block.id}
                  selectedNode={selectedNode}
                  onSelect={selectNode}
                  onDelete={deleteItem(idx)}
                  onDuplicate={duplicateListItem(idx)}
                  style={{ flex: 1 }}
                >
                  <EditableText
                    value={item}
                    onChange={(v) => handleBulletChange(idx, v)}
                    tag="span"
                    style={{ fontSize: 12, color: '#333', flex: 1 }}
                    onEnter={handleBulletEnter(idx)}
                     onBackspaceEmpty={() => {
                       if (items.length <= 1) {
                         updateBlockContent(block.id, []);
                       } else {
                         handleBulletChange(idx, '');
                       }
                     }}
                   />
                 </Node>
                </div>
              </li>
            ))}
            <li style={{ fontSize: 12, color: '#999', listStyle: 'none', marginTop: 1 }}>
              <button className="editor-only"
                type="button"
                onClick={() => {
                  const newItems = [...items, 'New bullet item'];
                  updateBlockContent(block.id, newItems);
                  focusNewItem(block.id, newItems);
                }}
                onMouseDown={(e) => e.preventDefault()}
                style={{ background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: 12, padding: 0 }}
              >
                + Add item
              </button>
            </li>
          </ul>
        </Node>
      );
    }

    case 'numbered-list': {
      const items = Array.isArray(block.content) ? (block.content as string[]) : [];
      const visibleItems = items.length === 0 ? [''] : items;

      const handleItemEnter = (index: number) => () => {
        const currentItem = items[index] || '';
        if (currentItem.trim() === '') {
          if (items.length <= 1) {
            updateBlockContent(block.id, []);
          } else {
            const newItems = items.filter((_, i) => i !== index);
            updateBlockContent(block.id, newItems);
          }
          return;
        }
        const newItem = 'New list item';
        const newItems = [...items];
        newItems.splice(index + 1, 0, newItem);
        updateBlockContent(block.id, newItems);
        setTimeout(() => {
          const selectors = `[data-block-id="${block.id}"] [data-item-index="${index + 1}"] [contenteditable="true"]`;
          const el = document.querySelector(selectors) as HTMLElement | null;
          if (el) {
            el.focus();
            const range = document.createRange();
            range.selectNodeContents(el);
            const sel = window.getSelection();
            if (sel) {
              sel.removeAllRanges();
              sel.addRange(range);
            }
          }
        }, 50);
      };

      const handleItemChange = (index: number, value: string) => {
        const trimmed = value.trim();
        if (trimmed === '') {
          const newItems = items.filter((_, i) => i !== index);
          updateBlockContent(block.id, newItems);
        } else {
          const newItems = [...items];
          newItems[index] = trimmed;
          updateBlockContent(block.id, newItems);
        }
      };

      return (
        <Node nodeId={`block-${block.id}`} nodeType="numbered-list" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <ol style={{ paddingLeft: 14, margin: '0 0 6px', listStyle: 'decimal' }}>
            {visibleItems.map((item, idx) => (
              <li key={`${block.id}-list-${idx}`} data-item-index={idx} style={{ fontSize: 12, color: '#333', marginBottom: 0, paddingRight: 8 }}>
                 <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
                  <Node
                  nodeId={`list-item-${block.id}-${idx}`}
                  nodeType="list-item"
                  parentBlockId={block.id}
                  selectedNode={selectedNode}
                  onSelect={selectNode}
                  onDelete={deleteItem(idx)}
                  onDuplicate={duplicateListItem(idx)}
                  style={{ flex: 1 }}
                >
                  <EditableText
                    value={item}
                    onChange={(v) => handleItemChange(idx, v)}
                    tag="span"
                    style={{ fontSize: 12, color: '#333', flex: 1 }}
                    onEnter={handleItemEnter(idx)}
                     onBackspaceEmpty={() => {
                       if (items.length <= 1) {
                         updateBlockContent(block.id, []);
                       } else {
                         handleItemChange(idx, '');
                       }
                     }}
                   />
                 </Node>
                </div>
              </li>
            ))}
            <li style={{ fontSize: 12, color: '#999', listStyle: 'none', marginTop: 1 }}>
              <button className="editor-only"
                type="button"
                onClick={() => {
                  const newItems = [...items, 'New list item'];
                  updateBlockContent(block.id, newItems);
                  focusNewItem(block.id, newItems);
                }}
                onMouseDown={(e) => e.preventDefault()}
                style={{ background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: 12, padding: 0 }}
              >
                + Add item
              </button>
            </li>
          </ol>
        </Node>
      );
    }

    case 'divider':
      const dividerStyle = (block.style || {}) as Record<string, string | number>;
      return (
        <Node nodeId={`block-${block.id}`} nodeType="divider" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <hr
            style={{
              border: 'none',
              borderTop: '1px solid #e5e7eb',
              margin: `${dividerStyle.marginTop ?? 8}px 0 ${dividerStyle.marginBottom ?? 8}px`,
            }}
          />
        </Node>
      );

    case 'spacer': {
      const height = typeof block.content === 'object' && block.content && typeof (block.content as any).height === 'number'
        ? Math.min((block.content as any).height, 125)
        : 16;
      return (
        <Node nodeId={`block-${block.id}`} nodeType="spacer" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div style={{ height, background: 'transparent' }} />
        </Node>
      );
    }

    case 'experience': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Experience';
      const variant = (block.style as any)?.variant;
      const isModern = variant === 'modern';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="experience" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', margin: '0 0 10px', outline: 'none', ...(block.style || {}) }}
              />
            </Node>
            {isModern ? (
              <div style={{ position: 'relative', paddingLeft: 18 }}>
                <div style={{ position: 'absolute', left: 6, top: 6, bottom: 6, width: 1, background: '#e2e8f0' }} />
                {items.map((item, idx) => (
                  <Node key={item.id || idx} nodeId={`exp-item-${item.id}`} nodeType="experience-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ marginBottom: 14, position: 'relative' }}>
                    <div style={{ position: 'absolute', left: -15, top: 6, width: 10, height: 10, borderRadius: '50%', border: '2px solid #C9A961', background: '#fff' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{ flex: 1 }}>
                        <Node nodeId={`exp-field-${item.id}-position`} nodeType="experience-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'position')}>
                          <EditableText value={item.position || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, position: v })} tag="div" style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', outline: 'none' }} />
                        </Node>
                        <Node nodeId={`exp-field-${item.id}-company`} nodeType="experience-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'company')}>
                          <EditableText value={item.company || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, company: v })} tag="div" style={{ fontSize: 11.5, color: '#64748b', marginTop: 1, outline: 'none' }} />
                        </Node>
                        {item.location ? (
                          <Node nodeId={`exp-field-${item.id}-location`} nodeType="experience-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'location')}>
                            <EditableText value={item.location} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, location: v })} tag="div" style={{ fontSize: 11, color: '#94a3b8', marginTop: 1, outline: 'none' }} />
                          </Node>
                        ) : null}
                      </div>
                      {(item.startDate || item.endDate || item.current) && (
                        <Node nodeId={`exp-field-${item.id}-dates`} nodeType="experience-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={() => {
                          const items = Array.isArray(block.content) ? block.content as any[] : [];
                          if (idx >= 0 && idx < items.length) {
                            updateItemInBlock(block.id, idx, { ...items[idx], startDate: '', endDate: '', current: false });
                          }
                        }}>
                          <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <EditableText value={item.startDate} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} tag="span" style={{ fontSize: 11, color: '#64748b', fontWeight: 600, outline: 'none' }} />
                            <span style={{ color: '#94a3b8' }}>–</span>
                            {item.current ? (
                              <EditableText value="Present" onChange={(v) => { const next = v.trim(); if (next && next.toLowerCase() !== 'present') { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: next }); } else if (!next) { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: '' }); } }} tag="span" style={{ fontSize: 11, color: '#64748b', fontWeight: 600, outline: 'none' }} />
                            ) : (
                              <EditableText value={item.endDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} tag="span" style={{ fontSize: 11, color: '#64748b', fontWeight: 600, outline: 'none' }} />
                            )}
                            <input className="editor-only" type="checkbox" checked={!!item.current} onChange={(e) => updateItemInBlock(block.id, idx, { ...item, current: e.target.checked })} style={{ width: 12, height: 12, cursor: 'pointer' }} title="Currently working here" />
                          </span>
                        </Node>
                      )}
                    </div>
                    <ul style={{ paddingLeft: 14, margin: '4px 0 0' }}>
                      {toDescArray(item.description).map((desc: string, dIdx: number) => {
                        const deleteBullet = () => {
                          const itemIndex = items.findIndex((i: any) => i.id === item.id);
                          if (itemIndex === -1) return;
                          const currentItem = items[itemIndex];
                          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== dIdx);
                          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
                        };
                        const duplicateBullet = () => {
                          const itemIndex = items.findIndex((i: any) => i.id === item.id);
                          if (itemIndex === -1) return;
                          const currentItem = items[itemIndex];
                          const desc = [...toDescArray(currentItem.description)];
                          const newBullet = desc[dIdx] || '';
                          desc.splice(dIdx + 1, 0, newBullet);
                          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
                        };
                        return (
                          <Node key={dIdx} nodeId={`exp-bullet-${item.id}-${dIdx}`} nodeType="bullet-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteBullet} onDuplicate={duplicateBullet}>
                            <li style={{ fontSize: 11.5, color: '#334155', marginBottom: 0, paddingRight: 8, lineHeight: 1.55 }}>
                              <EditableText value={desc} onChange={(v) => { const newDesc = [...toDescArray(item.description)]; newDesc[dIdx] = v; updateItemInBlock(block.id, idx, { ...item, description: newDesc }); }} tag="span" style={{ fontSize: 11.5, color: '#334155', outline: 'none' }} />
                            </li>
                          </Node>
                        );
                      })}
                    </ul>
                  </Node>
                ))}
              </div>
            ) : items.map((item, idx) => (
              <Node key={item.id || idx} nodeId={`exp-item-${item.id}`} nodeType="experience-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ marginBottom: 8, paddingLeft: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 0 }}>
                  <div style={{ flex: 1 }}>
                     <Node nodeId={`exp-field-${item.id}-position`} nodeType="experience-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'position')}>
                      <EditableText value={item.position || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, position: v })} tag="div" style={{ fontSize: 13, fontWeight: '600', color: '#111', outline: 'none' }} />
                    </Node>
                     <Node nodeId={`exp-field-${item.id}-company`} nodeType="experience-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'company')}>
                      <EditableText value={item.company || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, company: v })} tag="div" style={{ fontSize: 12, color: '#555', marginTop: 1, outline: 'none' }} />
                    </Node>
                    {item.location ? (
                       <Node nodeId={`exp-field-${item.id}-location`} nodeType="experience-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'location')}>
                        <EditableText value={item.location} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, location: v })} tag="div" style={{ fontSize: 12, color: '#888', marginTop: 1, outline: 'none' }} />
                      </Node>
                    ) : null}
                  </div>
                  {(item.startDate || item.endDate || item.current) && (
                  <Node nodeId={`exp-field-${item.id}-dates`} nodeType="experience-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={() => {
                    const items = Array.isArray(block.content) ? block.content as any[] : [];
                    if (idx >= 0 && idx < items.length) {
                      updateItemInBlock(block.id, idx, { ...items[idx], startDate: '', endDate: '', current: false });
                    }
                  }}>
                    <span style={{ fontSize: 12, color: '#6366F1', fontWeight: '600', whiteSpace: 'nowrap', marginLeft: 8, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <EditableText value={item.startDate} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} tag="span" style={{ fontSize: 12, color: '#6366F1', fontWeight: '600', outline: 'none' }} />
                      <span style={{ color: '#6366F1' }}>–</span>
                      {item.current ? (
                        <EditableText value="Present" onChange={(v) => { const next = v.trim(); if (next && next.toLowerCase() !== 'present') { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: next }); } else if (!next) { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: '' }); } }} tag="span" style={{ fontSize: 12, color: '#6366F1', fontWeight: '600', outline: 'none' }} />
                      ) : (
                        <EditableText value={item.endDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} tag="span" style={{ fontSize: 12, color: '#6366F1', fontWeight: '600', outline: 'none' }} />
                      )}
                      <input className="editor-only" type="checkbox" checked={!!item.current} onChange={(e) => updateItemInBlock(block.id, idx, { ...item, current: e.target.checked })} style={{ width: 12, height: 12, cursor: 'pointer' }} title="Currently working here" />
                    </span>
                  </Node>
                  )}
                </div>
                <ul style={{ paddingLeft: 14, margin: 0 }}>
                    {toDescArray(item.description).map((desc: string, dIdx: number) => {
                    const deleteBullet = () => {
                      const itemIndex = items.findIndex((i: any) => i.id === item.id);
                      if (itemIndex === -1) return;
                      const currentItem = items[itemIndex];
                      const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== dIdx);
                      updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
                  };
                    const duplicateBullet = () => {
                      const itemIndex = items.findIndex((i: any) => i.id === item.id);
                      if (itemIndex === -1) return;
                      const currentItem = items[itemIndex];
                      const desc = [...toDescArray(currentItem.description)];
                      const newBullet = desc[dIdx] || '';
                      desc.splice(dIdx + 1, 0, newBullet);
                      updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
                    };
                    return (
                      <Node key={dIdx} nodeId={`exp-bullet-${item.id}-${dIdx}`} nodeType="bullet-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteBullet} onDuplicate={duplicateBullet}>
                         <li style={{ fontSize: 12, color: '#333', marginBottom: 0, paddingRight: 8 }}>
                          <EditableText value={desc} onChange={(v) => { const newDesc = [...toDescArray(item.description)]; newDesc[dIdx] = v; updateItemInBlock(block.id, idx, { ...item, description: newDesc }); }} tag="span" style={{ fontSize: 12, color: '#333', outline: 'none' }} />
                        </li>
                      </Node>
                    );
                  })}
                </ul>
              </Node>
            ))}
            <button className="editor-only"
              type="button"
              onClick={() => {
                const newItem = { id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] };
                addItemToBlock(block.id, newItem);
                const newItems = [...items, newItem];
                focusNewItem(block.id, newItems);
              }}
              onMouseDown={(e) => e.preventDefault()}
              style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}
            >
              + Add experience
            </button>
          </div>
        </Node>
      );
    }

    case 'education': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Education';
      const variant = (block.style as any)?.variant;
      const isModern = variant === 'modern';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="education" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', margin: '0 0 10px', outline: 'none', ...(block.style || {}) }}
              />
            </Node>
            {items.map((item, idx) => (
              <Node key={item.id || idx} nodeId={`edu-item-${item.id}`} nodeType="education-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ marginBottom: 8, position: 'relative' }}>
                {item.degree ? (
                  <Node nodeId={`edu-field-${item.id}-degree`} nodeType="education-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'degree')}>
                    <EditableText
                      value={item.degree}
                      onChange={(v) => updateItemInBlock(block.id, idx, { ...item, degree: v })}
                      tag="div"
                      style={{ fontSize: 13, fontWeight: '600', color: '#111', outline: 'none' }}
                    />
                  </Node>
                ) : null}
                {item.institution ? (
                  <Node nodeId={`edu-field-${item.id}-institution`} nodeType="education-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'institution')}>
                    <EditableText
                      value={item.institution}
                      onChange={(v) => updateItemInBlock(block.id, idx, { ...item, institution: v })}
                      tag="div"
                      style={{ fontSize: 12, color: '#555', marginTop: 1, outline: 'none' }}
                    />
                  </Node>
                ) : null}
                {item.field ? (
                  <Node nodeId={`edu-field-${item.id}-field`} nodeType="education-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'field')}>
                    <EditableText
                      value={item.field}
                      onChange={(v) => updateItemInBlock(block.id, idx, { ...item, field: v })}
                      tag="span"
                      style={{ fontSize: 12, color: '#888', outline: 'none' }}
                    />
                  </Node>
                ) : null}
                {(item.startDate || item.endDate) && (
                <Node nodeId={`edu-field-${item.id}-dates`} nodeType="education-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={() => {
                  const items = Array.isArray(block.content) ? block.content as any[] : [];
                  if (idx >= 0 && idx < items.length) {
                    updateItemInBlock(block.id, idx, { ...items[idx], startDate: '', endDate: '' });
                  }
                }}>
                  <span style={{ fontSize: 12, color: '#6366F1', fontWeight: '600', whiteSpace: 'nowrap', marginLeft: 8, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <EditableText
                      value={item.startDate || ''}
                      onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })}
                      tag="span"
                      style={{ fontSize: 12, color: '#6366F1', fontWeight: '600', outline: 'none' }}
                    />
                    <span style={{ color: '#6366F1' }}>–</span>
                    <EditableText
                      value={item.endDate || 'Present'}
                      onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })}
                      tag="span"
                      style={{ fontSize: 12, color: '#6366F1', fontWeight: '600', outline: 'none' }}
                    />
                   </span>
                 </Node>
                 )}
               </Node>
            ))}
            <button className="editor-only"
              type="button"
              onClick={() => {
                const newItem = { id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' };
                addItemToBlock(block.id, newItem);
                const newItems = [...items, newItem];
                focusNewItem(block.id, newItems);
              }}
              onMouseDown={(e) => e.preventDefault()}
              style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}
            >
              + Add education
            </button>
          </div>
        </Node>
      );
    }

    case 'skills': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Skills';
      const variant = (block.style as any)?.variant;
      const isEuropean = variant === 'european';
      const isModern = variant === 'modern';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="skills" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', margin: '0 0 10px', outline: 'none', ...(block.style || {}) }}
              />
            </Node>
            {isModern ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px 18px' }}>
                {items.map((item, idx) => {
                  const level = item.level ?? 3;
                  const pct = Math.round((level / 5) * 100);
                  return (
                    <Node key={item.id || idx} nodeId={`skill-${item.id}`} nodeType="skill-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <EditableText value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} tag="div" style={{ fontSize: 11.5, color: '#0f172a', fontWeight: 500, outline: 'none', flex: 1 }} />
                      <div style={{ width: 72, height: 6, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', borderRadius: 999, background: '#C9A961' }} />
                      </div>
                    </Node>
                  );
                })}
              </div>
            ) : isEuropean ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {items.map((item, idx) => (
                  <Node key={item.id || idx} nodeId={`skill-${item.id}`} nodeType="skill-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 999, padding: '4px 9px', background: '#e8f3fc', color: '#164d86', fontSize: 12, fontWeight: 600 }}>
                    <EditableText value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} tag="span" style={{ color: '#164d86', fontSize: 12, fontWeight: 600, outline: 'none' }} />
                  </Node>
                ))}
              </div>
            ) : items.map((item, idx) => (
              <Node key={item.id || idx} nodeId={`skill-${item.id}`} nodeType="skill-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ marginBottom: 6, position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
                <EditableText
                  value={item.name || ''}
                  onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })}
                  tag="div"
                  style={{ fontSize: 12, color: '#333', flex: 1, outline: 'none' }}
                />
                <input className="editor-only"
                  type="range"
                  min="0"
                  max="5"
                  value={item.level ?? 0}
                  onChange={(e) => updateItemInBlock(block.id, idx, { ...item, level: parseInt(e.target.value, 10) })}
                  style={{ width: 80 }}
                />
              </Node>
            ))}
            <button className="editor-only"
              type="button"
              onClick={() => {
                const newItem = { id: generateId('skill'), name: 'Skill Name', level: 3 };
                addItemToBlock(block.id, newItem);
                const newItems = [...items, newItem];
                focusNewItem(block.id, newItems);
              }}
              onMouseDown={(e) => e.preventDefault()}
              style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}
            >
              + Add skill
            </button>
          </div>
        </Node>
      );
    }

    case 'projects': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Projects';
      const variant = (block.style as any)?.variant;
      const isModern = variant === 'modern';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="projects" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', margin: '0 0 10px', outline: 'none', ...(block.style || {}) }}
              />
            </Node>
            {isModern ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map((item, idx) => (
                  <Node key={item.id || idx} nodeId={`proj-item-${item.id}`} nodeType="project-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '0 12px', alignItems: 'start' }}>
                    <div>
                      <Node nodeId={`proj-field-${item.id}-name`} nodeType="project-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'name')}>
                        <EditableText value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} tag="div" style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', outline: 'none' }} />
                      </Node>
                      {item.technologies && item.technologies.length > 0 ? (
                        <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 2 }}>{item.technologies.join(', ')}</div>
                      ) : null}
                    </div>
                    <div>
                      <ul style={{ paddingLeft: 0, margin: 0 }}>
                      {toDescArray(item.description).map((desc: string, dIdx: number) => (
                        <Node key={dIdx} nodeId={`proj-desc-${item.id}-${dIdx}`} nodeType="project-description" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={() => updateItemInBlock(block.id, idx, { ...item, description: '' })}>
                          <li style={{ fontSize: 11.5, color: '#334155', marginBottom: 0, lineHeight: 1.55 }}>
                            <EditableText value={desc} onChange={(v) => { const newDesc = [...toDescArray(item.description)]; newDesc[dIdx] = v; updateItemInBlock(block.id, idx, { ...item, description: newDesc }); }} tag="span" style={{ fontSize: 11.5, color: '#334155', outline: 'none' }} />
                          </li>
                        </Node>
                      ))}
                      </ul>
                    </div>
                    <div style={{ fontSize: 13, color: '#64748b' }}>↗</div>
                  </Node>
                ))}
              </div>
            ) : items.map((item, idx) => (
              <Node key={item.id || idx} nodeId={`proj-item-${item.id}`} nodeType="project-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ marginBottom: 0, position: 'relative' }}>
                <Node nodeId={`proj-field-${item.id}-name`} nodeType="project-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'name')}>
                  <EditableText
                    value={item.name || ''}
                    onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })}
                    tag="div"
                    style={{ fontSize: 13, fontWeight: '600', color: '#111', outline: 'none' }}
                  />
                </Node>
                {item.url ? (
                  <Node nodeId={`proj-field-${item.id}-url`} nodeType="project-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'url')}>
                    <EditableText
                      value={item.url}
                      onChange={(v) => updateItemInBlock(block.id, idx, { ...item, url: v })}
                      tag="div"
                      style={{ fontSize: 12, color: '#6366F1', marginTop: 1, outline: 'none' }}
                    />
                  </Node>
                ) : null}
                <ul style={{ paddingLeft: 0, margin: '3px 0 0' }}>
                  {toDescArray(item.description).map((desc: string, dIdx: number) => (
                    <Node key={dIdx} nodeId={`proj-desc-${item.id}-${dIdx}`} nodeType="project-description" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={() => updateItemInBlock(block.id, idx, { ...item, description: '' })}>
                      <li style={{ fontSize: 12, color: '#333', marginBottom: 0 }}>
                        <EditableText
                          value={desc}
                          onChange={(v) => {
                            const newDesc = [...toDescArray(item.description)];
                            newDesc[dIdx] = v;
                            updateItemInBlock(block.id, idx, { ...item, description: newDesc });
                          }}
                          tag="span"
                          style={{ fontSize: 12, color: '#333', outline: 'none' }}
                        />
                      </li>
                    </Node>
                  ))}
                </ul>
              </Node>
            ))}
            <button className="editor-only"
              type="button"
              onClick={() => {
                const newItem = { id: generateId('proj'), name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' };
                addItemToBlock(block.id, newItem);
                const newItems = [...items, newItem];
                focusNewItem(block.id, newItems);
              }}
              onMouseDown={(e) => e.preventDefault()}
              style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}
            >
              + Add project
            </button>
          </div>
        </Node>
      );
    }

    case 'certifications': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Certifications';
      const variant = (block.style as any)?.variant;
      const isModern = variant === 'modern';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="certifications" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 16, fontWeight: '700', color: '#0f172a', margin: '0 0 10px', outline: 'none', ...(block.style || {}) }}
              />
            </Node>
            {items.map((item, idx) => (
              <Node key={item.id || idx} nodeId={`cert-item-${item.id}`} nodeType="certification-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ marginBottom: 0, position: 'relative', fontSize: 12, color: '#333' }}>
                <div>
                  <Node nodeId={`cert-field-${item.id}-name`} nodeType="certification-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'name')}>
                    <EditableText
                      value={item.name || ''}
                      onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })}
                      tag="span"
                      style={{ fontSize: 12, color: '#333', outline: 'none' }}
                    />
                  </Node>
                  <span style={{ color: '#888' }}>
                    {' — '}
                    <Node nodeId={`cert-field-${item.id}-issuer`} nodeType="certification-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'issuer')}>
                      <EditableText
                        value={item.issuer || ''}
                        onChange={(v) => updateItemInBlock(block.id, idx, { ...item, issuer: v })}
                        tag="span"
                        style={{ fontSize: 12, color: '#888', outline: 'none' }}
                      />
                    </Node>
                    {item.date ? (
                      <Node nodeId={`cert-field-${item.id}-date`} nodeType="certification-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'date')}>
                        <EditableText
                          value={item.date}
                          onChange={(v) => updateItemInBlock(block.id, idx, { ...item, date: v })}
                          tag="span"
                          style={{ fontSize: 12, color: '#888', outline: 'none' }}
                        />
                      </Node>
                    ) : null}
                    {item.credentialId ? (
                      <Node nodeId={`cert-field-${item.id}-credentialId`} nodeType="certification-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'credentialId')}>
                        <EditableText
                          value={item.credentialId}
                          onChange={(v) => updateItemInBlock(block.id, idx, { ...item, credentialId: v })}
                          tag="span"
                          style={{ fontSize: 12, color: '#666', outline: 'none' }}
                        />
                      </Node>
                    ) : null}
                  </span>
                </div>
              </Node>
            ))}
            <button className="editor-only"
              type="button"
              onClick={() => {
                const newItem = { id: generateId('cert'), name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' };
                addItemToBlock(block.id, newItem);
                const newItems = [...items, newItem];
                focusNewItem(block.id, newItems);
              }}
              onMouseDown={(e) => e.preventDefault()}
              style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}
            >
              + Add certification
            </button>
          </div>
        </Node>
      );
    }

    case 'languages': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Languages';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="languages" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px', outline: 'none' }}
              />
            </Node>
            {items.map((item, idx) => (
              <Node key={item.id || idx} nodeId={`lang-item-${item.id}`} nodeType="language-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ marginBottom: 0, position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Node nodeId={`lang-field-${item.id}-name`} nodeType="language-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'name')}>
                  <EditableText
                    value={item.name || ''}
                    onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })}
                    tag="span"
                    style={{ fontSize: 12, color: '#333', outline: 'none', ...(block.style || {}) }}
                  />
                </Node>
                <Node nodeId={`lang-field-${item.id}-proficiency`} nodeType="language-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearItemField(idx, 'proficiency')}>
                  <EditableText
                    value={item.proficiency || ''}
                    onChange={(v) => updateItemInBlock(block.id, idx, { ...item, proficiency: v })}
                    tag="span"
                    style={{ fontSize: 12, color: '#888', outline: 'none', ...(block.style || {}) }}
                  />
                </Node>
              </Node>
            ))}
            <button className="editor-only"
              type="button"
              onClick={() => {
                const newItem = { id: generateId('lang'), name: 'Language', proficiency: 'Fluent' };
                addItemToBlock(block.id, newItem);
                const newItems = [...items, newItem];
                focusNewItem(block.id, newItems);
              }}
              onMouseDown={(e) => e.preventDefault()}
              style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}
            >
              + Add language
            </button>
          </div>
        </Node>
      );
    }

    case 'custom-section': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Custom Section';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="custom-section" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px', outline: 'none' }}
              />
            </Node>
            {items.map((item, idx) => (
              <Node key={item.id || idx} nodeId={`custom-item-${item.id}`} nodeType="custom-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(idx)} onDuplicate={duplicateItem(idx)} style={{ marginBottom: 0, position: 'relative' }}>
                <EditableText
                  value={item.content || ''}
                  onChange={(v) => updateItemInBlock(block.id, idx, { ...item, content: v })}
                  tag="p"
                  multiline
                  style={{ fontSize: 12, color: '#333', outline: 'none' }}
                />
              </Node>
            ))}
            <button className="editor-only"
              type="button"
              onClick={() => {
                const newItem = { id: generateId('item'), content: 'Add your content here.' };
                addItemToBlock(block.id, newItem);
                const newItems = [...items, newItem];
                focusNewItem(block.id, newItems);
              }}
              onMouseDown={(e) => e.preventDefault()}
              style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}
            >
              + Add item
            </button>
          </div>
        </Node>
      );
    }

    case 'profile': {
      const data = (block.content as any) || {};
      const title = (block as any).title || 'Profile';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="profile" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 12, fontWeight: '700', color: '#1675c1', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 0.7, outline: 'none' }}
              />
            </Node>
            <Node nodeId={`profile-field-${block.id}-fullName`} nodeType="profile-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearField('fullName')}>
              <EditableText
                value={data.fullName || ''}
                onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, fullName: v } })}
                tag="div"
                style={{ fontSize: 18, fontWeight: '700', color: '#263746', margin: 0, outline: 'none' }}
              />
            </Node>
            <Node nodeId={`profile-field-${block.id}-jobTitle`} nodeType="profile-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearField('jobTitle')}>
              <EditableText
                value={data.jobTitle || ''}
                onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, jobTitle: v } })}
                tag="div"
                style={{ fontSize: 12, color: '#526878', marginTop: '4px', outline: 'none' }}
              />
            </Node>
          </div>
        </Node>
      );
    }

    case 'contact': {
      const data = (block.content as any) || {};
      const title = (block as any).title || 'Contact Information';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="contact" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 12, fontWeight: '700', color: '#1675c1', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 0.7, outline: 'none' }}
              />
            </Node>
            <div style={{ display: 'grid', gap: 6, fontSize: 12, color: '#526878' }}>
              {(['phone', 'email', 'location', 'linkedin', 'github', 'website'] as const).map((key) => data[key] ? (
                <Node key={key} nodeId={`contact-field-${block.id}-${key}`} nodeType="contact-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearField(key)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <EditableText value={data[key]} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, [key]: v } })} tag="div" style={{ fontSize: 12, color: '#526878', overflowWrap: 'anywhere', outline: 'none', flex: 1 }} />
                  </div>
                </Node>
              ) : null)}
            </div>
          </div>
        </Node>
      );
    }

    case 'profile-image': {
      const data = (block.content as any) || {};
      const title = (block as any).title || 'Profile Image';
      return (
        <Node nodeId={`block-${block.id}`} nodeType="profile-image" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 12, fontWeight: '700', color: '#1675c1', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 0.7, outline: 'none' }}
              />
            </Node>
            <Node nodeId={`profile-image-element-${block.id}`} nodeType="profile-image-element" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearField('photo')}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
                {data.photo ? (
                  <img src={data.photo} alt="" style={{ width: 86, height: 86, borderRadius: '50%', objectFit: 'cover', border: '2px solid #8db8d2' }} />
                ) : (
                  <div style={{ width: 86, height: 86, borderRadius: '50%', background: '#8db8d2', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700 }}>
                    ?
                  </div>
                )}
              </div>
            </Node>
            <div className="editor-only" style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 0 }}>
              <label style={{ fontSize: 12, color: '#1675c1', cursor: 'pointer' }}>
                Change photo
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => updateBlock(block.id, { ...(block as any), content: { ...data, photo: String(reader.result) } });
                  reader.readAsDataURL(file);
                }} />
              </label>
              {data.photo ? <button className="editor-only" type="button" onClick={() => updateBlock(block.id, { ...(block as any), content: { ...data, photo: '' } })} style={{ border: 0, background: 'transparent', color: '#b42318', fontSize: 12, cursor: 'pointer' }}>Remove</button> : null}
            </div>
          </div>
        </Node>
      );
    }

    case 'social-links': {
      const items = Array.isArray(block.content) ? block.content : [];
      const title = (block as any).title || 'Social Links';
      const handleAdd = (platformId: string) => {
        const platform = getSocialPlatform(platformId);
        if (!platform) return;
        addItemToBlock(block.id, {
          id: generateId('sl'),
          platform: platform.id,
          label: platform.label,
          value: platform.defaultUrl,
        });
        setShowPlatformPicker(false);
      };

      const renderPlatformIcon = (platformId: string) => {
        const platform = getSocialPlatform(platformId);
        if (!platform) return null;
        const IconComponent = (SOCIAL_ICONS as Record<string, React.ComponentType<{ size?: number; style?: React.CSSProperties }>>)[platform.icon];
        if (IconComponent) {
          return <IconComponent size={14} style={{ flexShrink: 0 }} />;
        }
        return null;
      };

      useEffect(() => {
        if (showPlatformPicker && buttonRef.current) {
          const buttonRect = buttonRef.current.getBoundingClientRect();
          const pickerHeight = 280;
          const spaceBelow = window.innerHeight - buttonRect.bottom;
          setPickerAbove(spaceBelow < pickerHeight);
        }
      }, [showPlatformPicker]);

      return (
        <Node nodeId={`block-${block.id}`} nodeType="social-links" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div style={{ position: 'relative' }}>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h3"
                style={{ fontSize: 12, fontWeight: '700', color: '#1675c1', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 0.7, outline: 'none' }}
              />
            </Node>
            <div style={{ display: 'grid', gap: 6, fontSize: 12, color: '#526878' }}>
              {items.map((item: any, index: number) => (
                 <Node key={item.id} nodeId={`social-item-${item.id}`} nodeType="social-item" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={deleteItem(index)} onDuplicate={duplicateItem(index)}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                     <span style={{ width: 14, height: 14, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#526878' }}>
                       {renderPlatformIcon(item.platform)}
                     </span>
                     <EditableText
                       value={item.value}
                       onChange={(v) => updateItemInBlock(block.id, index, { ...item, value: v })}
                       tag="div"
                       style={{ fontSize: 12, color: '#526878', overflowWrap: 'anywhere', outline: 'none', flex: 1 }}
                     />
                   </div>
                 </Node>
              ))}
            </div>
            <div style={{ position: 'relative' }} ref={pickerRef}>
              <button
                ref={buttonRef}
                type="button"
                onClick={() => setShowPlatformPicker((prev) => !prev)}
                style={{
                  marginTop: 6,
                  background: 'transparent',
                  border: 'none',
                  color: '#6366F1',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '4px 0',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                + Add social link
              </button>
              {showPlatformPicker && (
                <div style={{
                  position: 'absolute',
                  ...(pickerAbove ? { bottom: '100%', marginBottom: 4 } : { top: '100%', marginTop: 4 }),
                  left: 0,
                  background: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 6,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  zIndex: 20,
                  minWidth: 180,
                  maxHeight: 240,
                  overflowY: 'auto',
                }}>
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => handleAdd(platform.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        width: '100%',
                        padding: '6px 10px',
                        border: 'none',
                        background: 'transparent',
                        cursor: 'pointer',
                        fontSize: 12,
                        color: '#333',
                        textAlign: 'left',
                      }}
                    >
                      {renderPlatformIcon(platform.id)}
                      {platform.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Node>
      );
    }

    case 'personal-info': {
      const info = (block.content as any) || {};
      const title = (block as any).title || 'Personal Information';
      const variant = (block.style as any)?.variant;
      if (variant === 'compact') {
        return (
          <Node nodeId={`block-${block.id}`} nodeType="personal-info" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
            <div>
              <Node nodeId={`personal-photo-${block.id}`} nodeType="personal-photo" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearField('photo')}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
                  {info.photo ? (
                    <img src={info.photo} alt="" style={{ width: 86, height: 86, borderRadius: '50%', objectFit: 'cover', border: '2px solid #8db8d2' }} />
                  ) : (
                    <div style={{ width: 86, height: 86, borderRadius: '50%', background: '#8db8d2', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700 }}>
                      {(info.fullName || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase()}
                    </div>
                  )}
                </div>
              </Node>
              <div className="editor-only" style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 0 }}>
                <label style={{ fontSize: 12, color: '#1675c1', cursor: 'pointer' }}>
                  Change photo
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => updateBlock(block.id, { ...(block as any), content: { ...info, photo: String(reader.result) } });
                    reader.readAsDataURL(file);
                  }} />
                </label>
                 {info.photo ? <button className="editor-only" type="button" onClick={() => updateBlock(block.id, { ...(block as any), content: { ...info, photo: '' } })} style={{ border: 0, background: 'transparent', color: '#b42318', fontSize: 12, cursor: 'pointer' }}>Remove</button> : null}
              </div>
              <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
                <EditableText
                  value={title}
                  onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                  tag="h3"
                  style={{ fontSize: 12, fontWeight: '700', color: '#1675c1', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: 0.7, outline: 'none' }}
                />
              </Node>
              <Node nodeId={`personal-field-${block.id}-fullName`} nodeType="personal-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearField('fullName')}>
                <EditableText
                  value={info.fullName || ''}
                  onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, fullName: v } })}
                  tag="div"
                  style={{ fontSize: 18, fontWeight: '700', color: '#263746', margin: 0, outline: 'none' }}
                />
              </Node>
              <Node nodeId={`personal-field-${block.id}-jobTitle`} nodeType="personal-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearField('jobTitle')}>
                <EditableText
                  value={info.jobTitle || ''}
                  onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, jobTitle: v } })}
                  tag="div"
                  style={{ fontSize: 12, color: '#526878', marginTop: '4px', outline: 'none' }}
                />
              </Node>
              <div style={{ display: 'grid', gap: 6, marginTop: 10, fontSize: 12, color: '#526878' }}>
                {(['phone', 'email', 'linkedin', 'github', 'location'] as const).map((key) => info[key] ? (
                  <Node key={key} nodeId={`personal-field-${block.id}-${key}`} nodeType="personal-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearField(key)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <EditableText value={info[key]} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, [key]: v } })} tag="div" style={{ fontSize: 12, color: '#526878', overflowWrap: 'anywhere', outline: 'none', flex: 1 }} />
                    </div>
                  </Node>
                ) : null)}
              </div>
            </div>
          </Node>
        );
       }
       return (
          <Node nodeId={`block-${block.id}`} nodeType="personal-info" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
          <div>
            <Node nodeId={`block-title-${block.id}`} nodeType="block-title" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearTitle} onDuplicate={duplicateBlockHandler}>
              <EditableText
                value={title}
                onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
                tag="h2"
                style={{ fontSize: 18, fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px', outline: 'none' }}
              />
            </Node>
            {Object.entries(info).map(([key, value]: [string, any]) => (
              <Node key={key} nodeId={`personal-field-${block.id}-${key}`} nodeType="personal-field" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode} onDelete={clearField(key)} style={{ marginBottom: 0 }}>
                <EditableText
                  value={value || ''}
                  onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, [key]: v } })}
                  tag="div"
                  style={{ fontSize: 12, color: '#333', outline: 'none' }}
                />
              </Node>
            ))}
          </div>
        </Node>
      );
     }

      case 'table': {
        const tableData = (block.content as any) || {};
        const rawRows = Array.isArray(tableData.rows) ? tableData.rows : [];
        const showBorders = tableData.showBorders !== false;
        const borderWidth = tableData.borderWidth || 1;
        const borderColor = tableData.borderColor || '#000000';
        const borderStyle = tableData.borderStyle || 'solid';
        const borderRadius = tableData.borderRadius || 0;
        const cellPadding = tableData.cellPadding || 'medium';
        const cellBackground = tableData.cellBackground || '';
        const textAlign = tableData.textAlign || 'left';
        const verticalAlign = tableData.verticalAlign || 'middle';
        const paddingMap = { small: 4, medium: 8, large: 12 };
        const padding = paddingMap[cellPadding as keyof typeof paddingMap] || 8;
        const columnWidths = Array.isArray(tableData.columnWidths) ? tableData.columnWidths : [];
        const rowHeights = Array.isArray(tableData.rowHeights) ? tableData.rowHeights : [];

        const updateTable = (patch: Record<string, unknown>) => {
          updateBlock(block.id, { content: { ...tableData, ...patch } });
        };

        const updateRows = (rows: any[]) => {
          updateTable({ rows });
        };

        const updateCell = (rowIndex: number, colIndex: number, patch: Record<string, unknown>) => {
          const newRows = [...rawRows];
          const row = { ...newRows[rowIndex], cells: [...newRows[rowIndex].cells] };
          const cell = { ...row.cells[colIndex], ...patch };
          row.cells[colIndex] = cell;
          newRows[rowIndex] = row;
          updateRows(newRows);
        };

        const addRow = (index?: number) => {
          const colCount = rawRows[0]?.cells.length || 3;
          const newRow = {
            id: generateId('row'),
            cells: Array.from({ length: colCount }, () => ({ id: generateId('cell'), content: '', colspan: 1, rowspan: 1, style: {} })),
          };
          const newRows = [...rawRows];
          if (typeof index === 'number') {
            newRows.splice(index, 0, newRow);
          } else {
            newRows.push(newRow);
          }
          updateRows(newRows);
        };

        const deleteRow = (rowIndex: number) => {
          if (rawRows.length <= 1) return;
          const newRows = rawRows.filter((_: any, idx: number) => idx !== rowIndex);
          updateRows(newRows);
        };

        const addColumn = (index?: number) => {
          const newRows = rawRows.map((row: any) => {
            const cells = [...row.cells];
            const newCell = { id: generateId('cell'), content: '', colspan: 1, rowspan: 1, style: {} };
            if (typeof index === 'number') {
              cells.splice(index, 0, newCell);
            } else {
              cells.push(newCell);
            }
            return { ...row, cells };
          });
          updateRows(newRows);
        };

        const deleteColumn = (colIndex: number) => {
          if (rawRows[0]?.cells.length <= 1) return;
          const newRows = rawRows.map((row: any) => ({
            ...row,
            cells: row.cells.filter((_: any, idx: number) => idx !== colIndex),
          }));
          updateRows(newRows);
        };

        const mergeCells = (startRow: number, startCol: number, endRow: number, endCol: number) => {
          if (startRow === endRow && startCol === endCol) return;
          const newRows = rawRows.map((row: any) => ({ ...row, cells: [...row.cells] }));
          const minRow = Math.min(startRow, endRow);
          const maxRow = Math.max(startRow, endRow);
          const minCol = Math.min(startCol, endCol);
          const maxCol = Math.max(startCol, endCol);
          const mergedContent = [];
          for (let r = minRow; r <= maxRow; r++) {
            for (let c = minCol; c <= maxCol; c++) {
              const cell = newRows[r].cells[c];
              if (cell && cell.content) mergedContent.push(cell.content);
            }
          }
          const mainCell = { ...newRows[minRow].cells[minCol], content: mergedContent.join(' '), colspan: maxCol - minCol + 1, rowspan: maxRow - minRow + 1 };
          newRows[minRow].cells[minCol] = mainCell;
          for (let r = minRow; r <= maxRow; r++) {
            for (let c = minCol; c <= maxCol; c++) {
              if (r === minRow && c === minCol) continue;
              newRows[r].cells[c] = { ...newRows[r].cells[c], content: '', colspan: 0, rowspan: 0 };
            }
          }
          updateRows(newRows);
        };

        const unmergeCells = (rowIndex: number, colIndex: number) => {
          const cell = rawRows[rowIndex]?.cells[colIndex];
          if (!cell || (cell.colspan || 1) === 1 && (cell.rowspan || 1) === 1) return;
          const newRows = rawRows.map((row: any) => ({ ...row, cells: [...row.cells] }));
          const colspan = cell.colspan || 1;
          const rowspan = cell.rowspan || 1;
          newRows[rowIndex].cells[colIndex] = { ...cell, colspan: 1, rowspan: 1 };
          for (let r = rowIndex; r < rowIndex + rowspan && r < newRows.length; r++) {
            for (let c = colIndex; c < colIndex + colspan && c < (newRows[r]?.cells.length || 0); c++) {
              if (r === rowIndex && c === colIndex) continue;
              if (!newRows[r]) continue;
              newRows[r].cells[c] = { ...newRows[r].cells[c], content: '', colspan: 1, rowspan: 1 };
            }
          }
          updateRows(newRows);
        };

        const borderStyleValue = showBorders ? `${borderWidth}px ${borderStyle} ${borderColor}` : 'none';
        const tableStyle: React.CSSProperties = {
          width: '100%',
          borderCollapse: 'collapse',
          border: borderStyleValue,
          borderRadius,
          overflow: 'hidden',
          tableLayout: 'fixed',
        };

        return (
          <Node nodeId={`block-${block.id}`} nodeType="table" parentBlockId={block.id} selectedNode={selectedNode} onSelect={selectNode}>
            <div style={{ overflowX: 'auto' }}>
              <table style={tableStyle}>
                <tbody>
                  {rawRows.map((row: any, rowIndex: number) => (
                    <tr key={row.id || rowIndex} style={{ height: rowHeights[rowIndex] || undefined }}>
                      {row.cells.map((cell: any, colIndex: number) => {
                        if ((cell.colspan || 1) <= 0) return null;
                        const cellStyle: React.CSSProperties = {
                          border: borderStyleValue,
                          padding: `${padding}px`,
                          fontSize: 12,
                          color: '#333',
                          minWidth: 80,
                          outline: 'none',
                          textAlign: textAlign as React.CSSProperties['textAlign'],
                          verticalAlign: verticalAlign as React.CSSProperties['verticalAlign'],
                          background: cellBackground || cell.style?.background || '',
                          width: columnWidths[colIndex] || undefined,
                        };
                        return (
                          <td
                            key={cell.id || colIndex}
                            colSpan={cell.colspan || 1}
                            rowSpan={cell.rowspan || 1}
                            style={cellStyle}
                          >
                            <EditableText
                              value={cell.content || ''}
                              onChange={(v) => updateCell(rowIndex, colIndex, { content: v })}
                              tag="div"
                              style={{ fontSize: 12, color: '#333', outline: 'none', minHeight: 20 }}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Node>
        );
      }
      return <div style={{ fontSize: 12, color: '#999', padding: 8 }}>Unsupported block type: {(block as any).type}</div>;
    }
  };

interface VariantSwitcherProps {
  block: ResumeBlock;
  onVariantChange: (variantId: string) => void;
}

export const VariantSwitcher: React.FC<VariantSwitcherProps> = ({ block, onVariantChange }) => {
  const def = getWidgetDefinition(block.type);
  if (!def || def.variants.length <= 1) return null;
  const currentVariant = (block as any).variant || (block.style as any)?.variant || def.defaultVariant;
  return (
    <select
      value={currentVariant}
      onChange={(e) => onVariantChange(e.target.value)}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        background: '#111',
        border: '1px solid #333',
        color: '#DFFF00',
        borderRadius: 4,
        padding: '3px 6px',
        fontSize: 11,
        cursor: 'pointer',
        fontFamily: 'var(--font-sans)',
        fontWeight: 600,
        outline: 'none',
      }}
      title="Change block variant"
    >
      {def.variants.map((v) => (
        <option key={v.id} value={v.id}>{v.name}</option>
      ))}
    </select>
  );
};

