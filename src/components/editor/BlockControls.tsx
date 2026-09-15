import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { GripVertical, Copy, Trash2, Plus, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { useResume } from '../../hooks/useResume';
import { useEditor } from '../../context/EditorContext';
import { ResumeBlockType, generateId } from '../../types';
import { headingBlock, paragraphBlock, bulletBlock, dividerBlock, spacerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, customSectionBlock, personalInfoBlock } from '../../services/resumeBlocks';

const getItemIndexFromNodeId = (blockId: string, nodeId: string): number | null => {
  if (nodeId.startsWith('bullet-')) {
    const parts = nodeId.split('-');
    return parseInt(parts[parts.length - 1], 10);
  }
  if (nodeId.startsWith('list-item-')) {
    const parts = nodeId.split('-');
    return parseInt(parts[parts.length - 1], 10);
  }
  return null;
};

const getItemIdFromNodeId = (nodeId: string): string | null => {
  const prefixes = [
    'exp-item-', 'edu-item-', 'skill-', 'proj-item-', 'cert-item-', 'lang-item-', 'custom-item-', 'social-item-',
    'exp-field-', 'edu-field-', 'proj-field-', 'cert-field-', 'lang-field-',
  ];
  for (const prefix of prefixes) {
    if (nodeId.startsWith(prefix)) {
      return nodeId.slice(prefix.length);
    }
  }
  return null;
};

const getFieldNameFromNodeId = (nodeId: string): string | null => {
  if (nodeId.includes('-field-')) {
    const parts = nodeId.split('-field-');
    return parts[parts.length - 1];
  }
  if (nodeId.startsWith('personal-field-') || nodeId.startsWith('profile-field-') || nodeId.startsWith('contact-field-') || nodeId.startsWith('social-field-')) {
    const parts = nodeId.split('-');
    return parts[parts.length - 1];
  }
  return null;
};

const updateTableContent = (block: any, patch: Record<string, unknown>) => {
  return { ...block, content: { ...(block.content || {}), ...patch } };
};

const addTableRow = (block: any, index?: number) => {
  const tableData = block.content || {};
  const rawRows = Array.isArray(tableData.rows) ? tableData.rows : [];
  const colCount = rawRows[0]?.cells?.length || 3;
  const newRow = {
    id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    cells: Array.from({ length: colCount }, () => ({ id: `cell-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, content: '', colspan: 1, rowspan: 1, style: {} })),
  };
  const newRows = [...rawRows];
  if (typeof index === 'number') {
    newRows.splice(index, 0, newRow);
  } else {
    newRows.push(newRow);
  }
  return updateTableContent(block, { rows: newRows });
};

const removeTableRow = (block: any, rowIndex: number) => {
  const tableData = block.content || {};
  const rawRows = Array.isArray(tableData.rows) ? tableData.rows : [];
  if (rawRows.length <= 1) return null;
  const newRows = rawRows.filter((_: any, idx: number) => idx !== rowIndex);
  return updateTableContent(block, { rows: newRows });
};

const addTableColumn = (block: any, index?: number) => {
  const tableData = block.content || {};
  const rawRows = Array.isArray(tableData.rows) ? tableData.rows : [];
  const newRows = rawRows.map((row: any) => {
    const cells = [...row.cells];
    const newCell = { id: `cell-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, content: '', colspan: 1, rowspan: 1, style: {} };
    if (typeof index === 'number') {
      cells.splice(index, 0, newCell);
    } else {
      cells.push(newCell);
    }
    return { ...row, cells };
  });
  return updateTableContent(block, { rows: newRows });
};

const removeTableColumn = (block: any, colIndex: number) => {
  const tableData = block.content || {};
  const rawRows = Array.isArray(tableData.rows) ? tableData.rows : [];
  if (rawRows[0]?.cells?.length <= 1) return null;
  const newRows = rawRows.map((row: any) => ({
    ...row,
    cells: row.cells.filter((_: any, idx: number) => idx !== colIndex),
  }));
  return updateTableContent(block, { rows: newRows });
};

interface BlockControlsProps {
  blockId: string;
  visible?: boolean;
}

const BlockControls: React.FC<BlockControlsProps> = ({ blockId, visible = false }) => {
  const [showTableMenu, setShowTableMenu] = useState(false);
  const { selectedNode, selectNode, clearSelection } = useEditor();
  const { deleteBlock, duplicateBlock, addBlockAfter, deleteItemFromBlock, duplicateItemInBlock, addItemToBlock, updateBlock, updateItemInBlock, updateBlockContent, blocks } = useResume();
  const tableMenuRef = useRef<HTMLDivElement | null>(null);
  const tableButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!showTableMenu) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (tableMenuRef.current && tableMenuRef.current.contains(target)) return;
      if (tableButtonRef.current && tableButtonRef.current.contains(target)) return;
      setShowTableMenu(false);
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowTableMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showTableMenu]);

  const node = selectedNode;
  const isBlockSelected = !!node && node.parentBlockId === blockId && node.nodeId === `block-${blockId}`;
  if (!visible && !isBlockSelected) return null;

  const resolvedBlockId = node?.parentBlockId || blockId;
  const block = blocks.find((b) => b.id === resolvedBlockId);
  if (!block) return null;

  const currentNodeType = node?.nodeType;
  const isBlockLevel = currentNodeType ? ['heading', 'paragraph', 'bullet-list', 'numbered-list', 'divider', 'spacer', 'experience', 'education', 'skills', 'projects', 'certifications', 'languages', 'custom-section', 'personal-info', 'profile', 'contact', 'profile-image', 'social-links', 'table'].includes(currentNodeType) : false;
  const isTitle = currentNodeType === 'block-title';
  const isItem = currentNodeType ? ['experience-item', 'education-item', 'skill-item', 'project-item', 'certification-item', 'language-item', 'custom-item', 'bullet-item', 'list-item', 'social-item'].includes(currentNodeType) : false;
  const isField = currentNodeType ? ['personal-field', 'profile-field', 'contact-field', 'social-field'].some((prefix) => currentNodeType === prefix || currentNodeType.endsWith('-field')) : false;
  const isPhoto = currentNodeType ? ['personal-photo', 'profile-image-element'].includes(currentNodeType) : false;
  const showAdd = isBlockLevel || isTitle || isItem;

  const handleDuplicate = () => {
    if (!node) return;
    if (isBlockLevel || isTitle) {
      duplicateBlock(resolvedBlockId);
    } else if (isItem) {
      const itemId = getItemIdFromNodeId(node.nodeId);
      if (!itemId) return;
      const items = Array.isArray(block.content) ? block.content as any[] : [];
      const idx = items.findIndex((i) => i && i.id === itemId);
      if (idx !== -1) {
        duplicateItemInBlock(resolvedBlockId, idx);
      }
    } else if (isPhoto) {
      const isProfileImage = node.nodeType === 'profile-image-element';
      if (isProfileImage || node.nodeType === 'personal-photo') {
        duplicateBlock(resolvedBlockId);
      }
    }
    clearSelection();
  };

  const handleDelete = () => {
    if (!node) return;
    if (isBlockLevel) {
      deleteBlock(resolvedBlockId);
    } else if (isTitle) {
      updateBlock(resolvedBlockId, { ...(block as any), title: '' });
    } else if (isItem) {
      const itemId = getItemIdFromNodeId(node.nodeId);
      if (!itemId) return;
      const items = Array.isArray(block.content) ? block.content as any[] : [];
      const idx = items.findIndex((i) => i && i.id === itemId);
      if (idx !== -1) {
        deleteItemFromBlock(resolvedBlockId, idx);
      }
    } else if (isField) {
      const fieldName = getFieldNameFromNodeId(node.nodeId);
      if (!fieldName) return;
      const isPersonalField = node.nodeType === 'personal-field';
      const isProfileField = node.nodeType === 'profile-field';
      const isContactField = node.nodeType === 'contact-field';
      const isSocialField = node.nodeType === 'social-field';
      if (isPersonalField || isProfileField || isContactField || isSocialField) {
        const info = (block.content as any) || {};
        updateBlock(resolvedBlockId, { ...(block as any), content: { ...info, [fieldName]: '' } });
      } else {
        const itemId = getItemIdFromNodeId(node.nodeId);
        if (!itemId) return;
        const items = Array.isArray(block.content) ? block.content as any[] : [];
        const idx = items.findIndex((i) => i && i.id === itemId);
        if (idx !== -1) {
          const item = items[idx];
          updateItemInBlock(resolvedBlockId, idx, { ...item, [fieldName]: '' });
        }
      }
    } else if (isPhoto) {
      const isProfileImage = node.nodeType === 'profile-image-element';
      const info = (block.content as any) || {};
      if (isProfileImage || node.nodeType === 'personal-photo') {
        updateBlock(resolvedBlockId, { ...(block as any), content: { ...info, photo: '' } });
      }
    }
    clearSelection();
  };

  const handleAdd = (type: ResumeBlockType) => {
    if (!node || !block) return;
    let newBlock: any;
    switch (type) {
      case 'heading':
        newBlock = headingBlock('New Heading');
        break;
      case 'paragraph':
        newBlock = paragraphBlock('Add your text here. Click to edit.');
        break;
      case 'bullet-list':
        newBlock = bulletBlock('First bullet item');
        break;
      case 'numbered-list':
        newBlock = { id: generateId('blk'), type: 'numbered-list' as ResumeBlockType, content: ['First item', 'Second item', 'Third item'], style: {} };
        break;
      case 'divider':
        newBlock = dividerBlock();
        break;
      case 'spacer':
        newBlock = spacerBlock(16);
        break;
      case 'table':
        newBlock = { id: generateId('blk'), type: 'table' as ResumeBlockType, title: 'Table', content: { rows: Array.from({ length: 3 }, () => ({ id: generateId('row'), cells: Array.from({ length: 3 }, () => ({ id: generateId('cell'), content: '' })) })), showBorders: false, borderWidth: 1, borderColor: '#000000', cellPadding: 'medium' }, style: {} };
        break;
      case 'experience':
        newBlock = experienceBlock([{ id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] }]);
        break;
      case 'education':
        newBlock = educationBlock([{ id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' }]);
        break;
      case 'skills':
        newBlock = skillsBlock([{ id: generateId('skill'), name: 'Skill Name', level: 3 }]);
        break;
      case 'projects':
        newBlock = projectsBlock([{ id: generateId('proj'), name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' }]);
        break;
      case 'certifications':
        newBlock = certificationsBlock([{ id: generateId('cert'), name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' }]);
        break;
      case 'languages':
        newBlock = languagesBlock([{ id: generateId('lang'), name: 'Language', proficiency: 'Fluent' }]);
        break;
      case 'custom-section':
        newBlock = customSectionBlock('New Section', [{ id: generateId('item'), content: 'Add your content here.' }]);
        break;
      default:
        newBlock = paragraphBlock('Add your text here. Click to edit.');
    }
    addBlockAfter(block.id, newBlock);
    setTimeout(() => {
      selectNode(`block-${newBlock.id}`, newBlock.type, newBlock.id);
    }, 50);
  };

  const handleAddItem = () => {
    if (!node || !block) return;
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
    setTimeout(() => {
      let nodeId: string;
      let nodeType: string;
      if (block.type === 'skills') {
        nodeId = `skill-${newItem.id}`;
        nodeType = 'skill-item';
      } else if (block.type === 'social-links') {
        nodeId = `social-item-${newItem.id}`;
        nodeType = 'social-item';
      } else {
        const prefix = block.type === 'languages' ? 'lang' : block.type === 'projects' ? 'proj' : block.type === 'certifications' ? 'cert' : block.type === 'education' ? 'edu' : block.type === 'experience' ? 'exp' : 'custom';
        nodeId = `${prefix}-item-${newItem.id}`;
        nodeType = block.type.slice(0, -1) + '-item';
      }
      selectNode(nodeId, nodeType, block.id);
    }, 50);
  };

  const handleAddListItem = () => {
    if (!node || !block) return;
    const isBullet = block.type === 'bullet-list';
    const items = Array.isArray(block.content) ? [...(block.content as string[]), isBullet ? 'New bullet item' : 'New list item'] : [isBullet ? 'New bullet item' : 'New list item'];
    const newIndex = items.length - 1;
    updateBlockContent(block.id, items);
    setTimeout(() => {
      const prefix = isBullet ? 'bullet' : 'list';
      selectNode(`${prefix}-${block.id}-${newIndex}`, isBullet ? 'bullet-item' : 'list-item', block.id);
    }, 50);
  };

  return (
    <div
      className="editor-only block-controls-rail"
      onMouseDown={(e) => e.preventDefault()}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: '#1a1a1a',
        borderRadius: 8,
        padding: '4px 8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
        border: '1px solid #333',
        position: 'relative',
        zIndex: 9999,
      }}
    >
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        title="Move"
        style={{
          background: 'transparent',
          border: 'none',
          color: '#fff',
          cursor: 'grab',
          padding: '3px 5px',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          opacity: 0.9,
        }}
      >
        <GripVertical size={12} />
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleDuplicate}
        title="Duplicate"
        style={{
          background: 'transparent',
          border: 'none',
          color: '#fff',
          cursor: 'pointer',
          padding: '3px 5px',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          opacity: 0.9,
        }}
      >
        <Copy size={12} />
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleDelete}
        title="Delete"
        style={{
          background: 'transparent',
          border: 'none',
          color: '#EF4444',
          cursor: 'pointer',
          padding: '3px 5px',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          opacity: 0.9,
        }}
      >
         <Trash2 size={12} />
      </button>
      {currentNodeType === 'table' && block.type === 'table' && (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#111', borderRadius: 8, padding: '4px 8px', border: '1px solid #2a2a2a', boxShadow: '0 2px 8px rgba(0,0,0,0.35)' }}>
          <div style={{ position: 'relative' }}>
            <button
              ref={tableButtonRef}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setShowTableMenu((prev) => !prev)}
              title="Table actions"
              style={{ background: 'rgba(223, 255, 0, 0.12)', border: '1px solid rgba(223, 255, 0, 0.35)', color: '#DFFF00', cursor: 'pointer', padding: '3px 10px', borderRadius: 6, display: 'inline-flex', alignItems: 'center', fontSize: 11, fontWeight: 700, gap: 4, fontFamily: 'var(--font-sans)' }}
            >
              <Plus size={11} /> Table
            </button>
            {showTableMenu && tableButtonRef.current && createPortal(
              <div
                ref={tableMenuRef}
                onMouseDown={(e) => e.stopPropagation()}
                style={{ position: 'fixed', top: tableButtonRef.current.getBoundingClientRect().bottom + 4, left: tableButtonRef.current.getBoundingClientRect().left, zIndex: 100002, background: '#1a1a1a', border: '1px solid #333', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.5)', padding: 4, minWidth: 140 }}
              >
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { const next = addTableRow(block); if (next) updateBlock(resolvedBlockId, next); setShowTableMenu(false); }} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '6px 10px', border: 'none', background: 'transparent', color: '#10B981', fontSize: 12, cursor: 'pointer', textAlign: 'left', borderRadius: 4, fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
                  <Plus size={12} /> Add Row
                </button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { const next = removeTableRow(block, ((block as any).content?.rows?.length || 1) - 1); if (next) updateBlock(resolvedBlockId, next); setShowTableMenu(false); }} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '6px 10px', border: 'none', background: 'transparent', color: '#EF4444', fontSize: 12, cursor: 'pointer', textAlign: 'left', borderRadius: 4, fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
                  <Trash2 size={12} /> Remove Row
                </button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { const next = addTableColumn(block); if (next) updateBlock(resolvedBlockId, next); setShowTableMenu(false); }} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '6px 10px', border: 'none', background: 'transparent', color: '#3B82F6', fontSize: 12, cursor: 'pointer', textAlign: 'left', borderRadius: 4, fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
                  <Plus size={12} /> Add Column
                </button>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { const next = removeTableColumn(block, ((block as any).content?.rows?.[0]?.cells?.length || 1) - 1); if (next) updateBlock(resolvedBlockId, next); setShowTableMenu(false); }} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '6px 10px', border: 'none', background: 'transparent', color: '#EF4444', fontSize: 12, cursor: 'pointer', textAlign: 'left', borderRadius: 4, fontFamily: 'var(--font-sans)', fontWeight: 600 }}>
                  <Trash2 size={12} /> Remove Column
                </button>
              </div>,
              document.body
            )}
          </div>
          <div style={{ width: 1, height: 16, background: '#2a2a2a', margin: '0 2px' }} />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => updateBlock(resolvedBlockId, { content: { ...(block as any).content, textAlign: 'left' } })}
            title="Align left"
            style={{ background: ((block as any).content.textAlign === 'left' ? 'rgba(255,255,255,0.12)' : 'transparent'), border: 'none', color: ((block as any).content.textAlign === 'left' ? '#DFFF00' : '#fff'), cursor: 'pointer', padding: '3px 6px', borderRadius: 4, display: 'flex', alignItems: 'center', opacity: 0.95 }}
          >
            <AlignLeft size={12} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => updateBlock(resolvedBlockId, { content: { ...(block as any).content, textAlign: 'center' } })}
            title="Align center"
            style={{ background: ((block as any).content.textAlign === 'center' ? 'rgba(255,255,255,0.12)' : 'transparent'), border: 'none', color: ((block as any).content.textAlign === 'center' ? '#DFFF00' : '#fff'), cursor: 'pointer', padding: '3px 6px', borderRadius: 4, display: 'flex', alignItems: 'center', opacity: 0.95 }}
          >
            <AlignCenter size={12} />
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => updateBlock(resolvedBlockId, { content: { ...(block as any).content, textAlign: 'right' } })}
            title="Align right"
            style={{ background: ((block as any).content.textAlign === 'right' ? 'rgba(255,255,255,0.12)' : 'transparent'), border: 'none', color: ((block as any).content.textAlign === 'right' ? '#DFFF00' : '#fff'), cursor: 'pointer', padding: '3px 6px', borderRadius: 4, display: 'flex', alignItems: 'center', opacity: 0.95 }}
          >
            <AlignRight size={12} />
          </button>
          <div style={{ width: 1, height: 16, background: '#2a2a2a', margin: '0 2px' }} />
          <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 2, position: 'relative' }} title="Border color">
            <input
              type="color"
              value={(block as any).content.borderColor || '#000000'}
              onChange={(e) => updateBlock(resolvedBlockId, { content: { ...(block as any).content, borderColor: e.target.value } })}
              onMouseDown={(e) => e.preventDefault()}
              style={{ width: 24, height: 24, padding: 0, border: '1px solid #888', borderRadius: 4, background: 'transparent', cursor: 'pointer', display: 'block' }}
            />
            <span style={{ fontSize: 8, color: '#aaa', whiteSpace: 'nowrap', lineHeight: 1 }}>Color</span>
          </div>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => updateBlock(resolvedBlockId, { content: { ...(block as any).content, showBorders: !(block as any).content.showBorders } })}
            title={(block as any).content.showBorders === false ? 'Show borders' : 'Hide borders'}
            style={{ background: 'transparent', border: 'none', color: ((block as any).content.showBorders === false ? '#EF4444' : '#DFFF00'), cursor: 'pointer', padding: '3px 6px', borderRadius: 4, display: 'flex', alignItems: 'center', opacity: 0.95 }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default BlockControls;
