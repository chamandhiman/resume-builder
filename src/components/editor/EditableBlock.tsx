import React, { useRef, useEffect, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ResumeBlock, ResumeBlockType, generateId } from '../../types';
import { BlockRenderer, getBlockLabel } from './BlockRenderers';
import { useResume } from '../../hooks/useResume';
import { useEditor } from '../../context/EditorContext';
import { useCanvasDnD } from '../../context/CanvasDnDContext';
import { headingBlock, paragraphBlock, bulletBlock, dividerBlock, spacerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, customSectionBlock, personalInfoBlock } from '../../services/resumeBlocks';
import { GripVertical } from 'lucide-react';
import EditorToolbar from './EditorToolbar';
import InsertionDropZone from './InsertionDropZone';

interface EditableBlockProps {
  block: ResumeBlock;
  onInsertBefore?: (type: ResumeBlockType, block: any) => void;
  onInsertAfter?: (type: ResumeBlockType, block: any) => void;
  isNew?: boolean;
}

const BLOCK_TYPE_LABELS: Record<ResumeBlockType, string> = {
  'heading': 'Heading',
  'paragraph': 'Paragraph',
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

const BLOCK_INSERT_OPTIONS: { label: string; type: ResumeBlockType; create: () => any }[] = [
  { label: 'Heading', type: 'heading', create: () => headingBlock('New Heading') },
  { label: 'Paragraph', type: 'paragraph', create: () => paragraphBlock('Lorem ipsum dolor sit amet, consectetur adipiscing elit. Add your content here.') },
  { label: 'Bullet List', type: 'bullet-list', create: () => bulletBlock('First bullet item') },
  { label: 'Numbered List', type: 'numbered-list', create: () => ({ id: '', type: 'numbered-list' as ResumeBlockType, content: ['First item', 'Second item', 'Third item'], style: {} }) },
  { label: 'Divider', type: 'divider', create: () => dividerBlock() },
  { label: 'Spacer', type: 'spacer', create: () => spacerBlock(16) },
  { label: 'Table', type: 'table' as ResumeBlockType, create: () => ({ id: '', type: 'table' as ResumeBlockType, title: 'Table', content: { rows: Array.from({ length: 3 }, () => ({ id: generateId('row'), cells: Array.from({ length: 3 }, () => ({ id: generateId('cell'), content: '' })) })), showBorders: false, borderWidth: 1, borderColor: '#000000', cellPadding: 'medium' }, style: {} }) },
  { label: 'Experience', type: 'experience', create: () => experienceBlock([{ id: '', company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] }]) },
  { label: 'Education', type: 'education', create: () => educationBlock([{ id: '', institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' }]) },
  { label: 'Skills', type: 'skills', create: () => skillsBlock([{ id: '', name: 'React', level: 5 }, { id: '', name: 'TypeScript', level: 5 }, { id: '', name: 'JavaScript', level: 4 }, { id: '', name: 'Node.js', level: 4 }]) },
  { label: 'Projects', type: 'projects', create: () => projectsBlock([{ id: '', name: 'Project Name', description: 'Describe your project, technologies used, and results here.', technologies: [], url: '' }]) },
  { label: 'Certifications', type: 'certifications', create: () => certificationsBlock([{ id: '', name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' }]) },
  { label: 'Languages', type: 'languages', create: () => languagesBlock([{ id: '', name: 'English', proficiency: 'Fluent' }, { id: '', name: 'Spanish', proficiency: 'Intermediate' }]) },
  { label: 'Custom Section', type: 'custom-section', create: () => customSectionBlock('New Section', [{ id: '', content: 'Add your content here.' }]) },
];

const getItemIndexFromNodeId = (block: ResumeBlock, nodeId: string): number | null => {
  const items = Array.isArray(block.content) ? block.content as any[] : [];
  if (nodeId.startsWith('bullet-')) {
    const parts = nodeId.split('-');
    return parseInt(parts[parts.length - 1], 10);
  }
  if (nodeId.startsWith('list-item-')) {
    const parts = nodeId.split('-');
    return parseInt(parts[parts.length - 1], 10);
  }
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item || !item.id) continue;
    if (nodeId === `exp-item-${item.id}`) return i;
    if (nodeId === `edu-item-${item.id}`) return i;
    if (nodeId === `skill-${item.id}`) return i;
    if (nodeId === `proj-item-${item.id}`) return i;
    if (nodeId === `cert-item-${item.id}`) return i;
    if (nodeId === `lang-item-${item.id}`) return i;
    if (nodeId === `custom-item-${item.id}`) return i;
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

const EditableBlock: React.FC<EditableBlockProps> = ({ block, onInsertBefore, onInsertAfter, isNew }) => {
  const { deleteBlock, duplicateBlock, addBlockAfter, deleteItemFromBlock, duplicateItemInBlock, addItemToBlock, updateBlock, updateItemInBlock } = useResume();
  const { selectedNode, selectNode, clearSelection, setToolbarRect } = useEditor();
  const { activeDragId, setActiveDrag, insertionTargetId, insertionPosition, setInsertionTarget, clearInsertion } = useCanvasDnD();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const isNodeInThisBlock = selectedNode?.parentBlockId === block.id;

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: block.id,
    data: { type: 'block', blockId: block.id },
  });

  const showBefore = insertionTargetId === block.id && insertionPosition === 'before';
  const showAfter = insertionTargetId === block.id && insertionPosition === 'after';

  useEffect(() => {
    if (!selectedNode) {
      setToolbarRect(null);
    }
  }, [selectedNode, setToolbarRect]);

  useEffect(() => {
    if (!selectedNode || !isNodeInThisBlock) {
      return;
    }

    const nodeEl = document.querySelector(`[data-node-id="${selectedNode.nodeId}"]`) as HTMLElement | null;
    if (!nodeEl) {
      setToolbarRect(null);
      return;
    }

    const rect = nodeEl.getBoundingClientRect();
    const toolbarHeight = 32;
    const gap = 6;
    let top = rect.top - toolbarHeight - gap;
    let left = rect.right - 200;
    if (top < 8) top = rect.bottom + gap;
    if (left < 8) left = 8;
    if (left + 200 > window.innerWidth) left = window.innerWidth - 208;
    setToolbarRect({ top, left });
  }, [selectedNode, isNodeInThisBlock, setToolbarRect]);

  useEffect(() => {
    return () => {
      setToolbarRect(null);
    };
  }, [setToolbarRect]);

  useEffect(() => {
    if (isNew && rootRef.current) {
      rootRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const timer = setTimeout(() => {
        const editable = rootRef.current?.querySelector('[contenteditable="true"]') as HTMLElement | null;
        if (editable) {
          editable.focus();
          const range = document.createRange();
          range.selectNodeContents(editable);
          const sel = window.getSelection();
          if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isNew]);

  const handleDuplicate = () => {
    if (!selectedNode) return;
    const { nodeId, nodeType } = selectedNode;
    const isBlockLevel = nodeId.startsWith('block-') && !nodeId.includes('-item-') && !nodeId.includes('-field-') && !nodeId.includes('-bullet-') && !nodeId.includes('-list-item-') && !nodeId.includes('-desc-') && !nodeId.includes('-photo-') && !nodeId.includes('-element-');
    if (isBlockLevel) {
      duplicateBlock(block.id);
    } else if (nodeType === 'bullet-item' || nodeType === 'list-item') {
      const parts = nodeId.split('-');
      const idx = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(idx)) duplicateItemInBlock(block.id, idx);
    } else if (nodeType.endsWith('-item') || nodeType === 'custom-item') {
      const idx = getItemIndexFromNodeId(block, nodeId);
      if (idx !== null) duplicateItemInBlock(block.id, idx);
    }
    clearSelection();
  };

  const handleDelete = () => {
    if (!selectedNode) return;
    const { nodeId, nodeType } = selectedNode;
    const isBlockLevel = nodeId.startsWith('block-') && !nodeId.includes('-item-') && !nodeId.includes('-field-') && !nodeId.includes('-bullet-') && !nodeId.includes('-list-item-') && !nodeId.includes('-desc-') && !nodeId.includes('-photo-') && !nodeId.includes('-element-');
    if (isBlockLevel) {
      deleteBlock(block.id);
    } else if (nodeType === 'bullet-item' || nodeType === 'list-item') {
      const parts = nodeId.split('-');
      const idx = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(idx)) deleteItemFromBlock(block.id, idx);
    } else if (nodeType.endsWith('-item') || nodeType === 'custom-item') {
      const idx = getItemIndexFromNodeId(block, nodeId);
      if (idx !== null) deleteItemFromBlock(block.id, idx);
    } else if (nodeType.endsWith('-field') || ['personal-field', 'profile-field', 'contact-field', 'social-field'].includes(nodeType)) {
      const fieldName = getFieldNameFromNodeId(nodeId);
      if (fieldName) {
        const info = (block.content as any) || {};
        updateBlock(block.id, { ...(block as any), content: { ...info, [fieldName]: '' } });
      }
    } else if (['personal-photo', 'profile-image-element'].includes(nodeType)) {
      const info = (block.content as any) || {};
      updateBlock(block.id, { ...(block as any), content: { ...info, photo: '' } });
    }
    clearSelection();
  };

  const handleInsert = (type: ResumeBlockType) => {
    const option = BLOCK_INSERT_OPTIONS.find(o => o.type === type);
    if (option) {
      const newBlock = option.create();
      if (onInsertAfter) {
        onInsertAfter(type, newBlock);
      } else {
        addBlockAfter(block.id, newBlock);
      }
    }
  };

  const handleInsertBefore = (type: ResumeBlockType) => {
    const option = BLOCK_INSERT_OPTIONS.find(o => o.type === type);
    if (option && onInsertBefore) {
      const newBlock = option.create();
      onInsertBefore(type, newBlock);
    }
  };

  const handleBlockMouseEnter = () => {
    // No hover effect needed for toolbar
  };

  const handleBlockMouseLeave = () => {
    // No hover effect needed for toolbar
  };

  const handleBlockClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, input')) return;
    selectNode(`block-${block.id}`, block.type, block.id);
    setInsertionTarget(block.id, 'after');
  };

  const [hovered, setHovered] = useState(false);

  const sortableStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform && { x: transform.x, y: transform.y, scaleX: 1, scaleY: 1 }),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: 'relative',
    zIndex: isDragging ? 1000 : 1,
    border: isDragging ? '1px solid #6366F1' : '1px solid transparent',
    borderRadius: 4,
    background: hovered && !isDragging ? '#fafafa' : 'transparent',
  };

  return (
    <>
      <InsertionDropZone id={`${block.id}-before`} isActive={showBefore} className="editor-only" />
      <div
        ref={(node) => {
          rootRef.current = node;
          setNodeRef(node);
        }}
        style={sortableStyle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={handleBlockClick}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, position: 'relative' }}>
              <div
                {...attributes}
                {...listeners}
                className="editor-only"
                style={{
                  position: 'absolute',
                  left: -20,
                  top: 4,
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'grab',
                  color: hovered ? '#6366F1' : 'transparent',
                  transition: 'color 150ms',
                  opacity: hovered ? 1 : 0,
                }}
              >
                <GripVertical size={14} />
              </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                position: 'relative',
                zIndex: 1,
              }}
            >
              <BlockRenderer block={block} />
            </div>

            <EditorToolbar blockId={block.id} className="editor-only" />
          </div>
        </div>

        <style>{`
          @keyframes block-insert-highlight {
            0% {
              box-shadow: 0 0 0 2px #6366F1, 0 0 0 6px rgba(99, 102, 241, 0.25);
              background: rgba(99, 102, 241, 0.06);
            }
            70% {
              box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.4), 0 0 0 4px rgba(99, 102, 241, 0.08);
              background: transparent;
            }
            100% {
              box-shadow: none;
              background: transparent;
            }
          }
        `}</style>
      </div>
      <InsertionDropZone id={`${block.id}-after`} isActive={showAfter} className="editor-only" />
    </>
  );
};

export default EditableBlock;