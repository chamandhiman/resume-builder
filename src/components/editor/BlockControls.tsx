import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { GripVertical, Copy, Trash2, Plus } from 'lucide-react';
import { useResume } from '../../hooks/useResume';
import { useEditor } from '../../context/EditorContext';
import { ResumeBlockType, generateId } from '../../types';
import { headingBlock, paragraphBlock, bulletBlock, dividerBlock, spacerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, customSectionBlock, personalInfoBlock } from '../../services/resumeBlocks';
import { INSERT_GROUPS } from './InsertControl';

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

interface BlockControlsProps {
  blockId: string;
  visible?: boolean;
}

const BlockControls: React.FC<BlockControlsProps> = ({ blockId, visible = false }) => {
  const [showAddMenu, setShowAddMenu] = useState(false);
  const { selectedNode, selectNode, clearSelection } = useEditor();
  const { deleteBlock, duplicateBlock, addBlockAfter, deleteItemFromBlock, duplicateItemInBlock, addItemToBlock, updateBlock, updateItemInBlock, updateBlockContent, blocks } = useResume();
  const addMenuRef = useRef<HTMLDivElement | null>(null);
  const addButtonRef = useRef<HTMLButtonElement | null>(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!showAddMenu) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(event.target as Node) && addButtonRef.current && !addButtonRef.current.contains(event.target as Node)) {
        setShowAddMenu(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowAddMenu(false);
      }
    };

    if (addButtonRef.current) {
      const rect = addButtonRef.current.getBoundingClientRect();
      setMenuPosition({
        top: rect.bottom + 4,
        left: rect.left,
      });
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showAddMenu]);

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
        newBlock = projectsBlock([{ id: generateId('proj'), name: 'Project Name', description: 'Describe your project, technologies used, and results here.', technologies: [], url: '' }]);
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
    setShowAddMenu(false);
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
        newItem = { id: generateId('proj'), name: 'Project Name', description: 'Describe your project, technologies used, and results here.', technologies: [], url: '' };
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
    setShowAddMenu(false);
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
    setShowAddMenu(false);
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
      {showAdd && (
        <div style={{ position: 'relative' }}>
           <button
             ref={addButtonRef}
             type="button"
             onMouseDown={(e) => e.preventDefault()}
             onClick={() => setShowAddMenu((prev) => !prev)}
             title="Add"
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
             <Plus size={12} />
           </button>
           {showAddMenu && createPortal(
             <div
               ref={addMenuRef}
               style={{
                 position: 'fixed',
                 top: menuPosition.top,
                 left: menuPosition.left,
                 zIndex: 100001,
                 background: '#1a1a1a',
                 border: '1px solid #333',
                 borderRadius: 10,
                 boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                 padding: 6,
                 minWidth: 180,
                 color: '#fff',
               }}
             >
               {(() => {
                 const groups = isBlockLevel || isTitle ? INSERT_GROUPS : isItem && node ? [{
                   label: 'ADD ITEM',
                   items: (node.nodeType === 'bullet-item' || node.nodeType === 'list-item') && (block.type === 'bullet-list' || block.type === 'numbered-list')
                     ? [{ label: block.type === 'bullet-list' ? 'Bullet item' : 'List item', type: block.type as ResumeBlockType, create: () => ({}) }]
                     : [{ label: `New ${block.type === 'experience' ? 'experience entry' : block.type === 'education' ? 'education entry' : block.type.slice(0, -1)}`, type: block.type as ResumeBlockType, create: () => ({}) }],
                 }] : [];
                 return groups.map((group) => (
                   <div key={group.label} style={{ marginBottom: 4 }}>
                     <div style={{ padding: '4px 12px', fontSize: 10, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                       {group.label}
                     </div>
                     {group.items.map((option) => (
                       <button
                         key={option.label}
                         type="button"
                         onMouseDown={(e) => e.preventDefault()}
                         onClick={() => {
                           if (isBlockLevel || isTitle) {
                             handleAdd(option.type);
                           } else if (node && (node.nodeType === 'bullet-item' || node.nodeType === 'list-item')) {
                             handleAddListItem();
                           } else if (isItem) {
                             handleAddItem();
                           }
                         }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          width: '100%',
                          padding: '6px 12px',
                          border: 'none',
                          background: 'transparent',
                          color: '#e5e7eb',
                          fontSize: 12,
                          cursor: 'pointer',
                          textAlign: 'left',
                          borderRadius: 4,
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#333')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                ));
              })()}
            </div>,
            document.body
          )}
        </div>
      )}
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
        {isBlockLevel || isTitle || isPhoto ? <Trash2 size={12} /> : '×'}
      </button>
    </div>
  );
};

export default BlockControls;
