import React, { useState, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { ResumeBlock, ResumeBlockType } from '../../types';
import { useResume } from '../../hooks/useResume';
import BlockWrapper from './BlockWrapper';
import InsertControl from './InsertControl';
import {
  headingBlock,
  paragraphBlock,
  bulletBlock,
  dividerBlock,
  spacerBlock,
  experienceBlock,
  educationBlock,
  skillsBlock,
  projectsBlock,
  certificationsBlock,
  languagesBlock,
  customSectionBlock,
} from '../../services/resumeBlocks';

interface BlockEditorProps {
  blocks: ResumeBlock[];
  onChange: (blocks: ResumeBlock[]) => void;
}

const BLOCK_TYPES: { type: ResumeBlockType; label: string; group: string }[] = [
  { type: 'heading', label: 'Heading', group: 'text' },
  { type: 'paragraph', label: 'Paragraph', group: 'text' },
  { type: 'bullet-list', label: 'Bullet List', group: 'text' },
  { type: 'numbered-list', label: 'Numbered List', group: 'text' },
  { type: 'divider', label: 'Divider', group: 'text' },
  { type: 'spacer', label: 'Spacer', group: 'text' },
  { type: 'table', label: 'Table', group: 'text' },
  { type: 'experience', label: 'Experience', group: 'resume' },
  { type: 'education', label: 'Education', group: 'resume' },
  { type: 'skills', label: 'Skills', group: 'resume' },
  { type: 'projects', label: 'Projects', group: 'resume' },
  { type: 'certifications', label: 'Certifications', group: 'resume' },
  { type: 'languages', label: 'Languages', group: 'resume' },
  { type: 'custom-section', label: 'Custom Section', group: 'custom' },
];

const BlockEditor: React.FC<BlockEditorProps> = ({ blocks, onChange }) => {
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [showMenu, setShowMenu] = useState<{ type: 'before' | 'after'; id: string } | null>(null);
  const { addBlockAfter, updateBlock, deleteBlock } = useResume();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(blocks, oldIndex, newIndex);
    onChange(reordered);
  };

  const handleAddBlock = useCallback((afterId: string | 'start', type: ResumeBlockType) => {
    let block: ResumeBlock;
    switch (type) {
      case 'heading':
        block = headingBlock('New Heading');
        break;
      case 'paragraph':
        block = paragraphBlock('Add your text here.');
        break;
      case 'bullet-list':
        block = bulletBlock('Bullet point');
        break;
      case 'numbered-list':
        block = { ...bulletBlock('Item 1'), type: 'numbered-list' };
        break;
      case 'divider':
        block = dividerBlock();
        break;
      case 'spacer':
        block = spacerBlock(16);
        break;
      case 'table':
        block = { id: '', type: 'table', title: 'Table', content: { rows: Array.from({ length: 3 }, () => ({ id: 'row-' + Date.now() + Math.random(), cells: Array.from({ length: 3 }, () => ({ id: 'cell-' + Date.now() + Math.random(), content: '' })) })), showBorders: false, borderWidth: 1, borderColor: '#000000', cellPadding: 'medium' }, style: {} };
        break;
      case 'experience':
        block = experienceBlock([{ id: 'exp-' + Date.now(), company: '', position: '', location: '', startDate: '', endDate: '', current: true, description: [''] }]);
        break;
      case 'education':
        block = educationBlock([{ id: 'edu-' + Date.now(), institution: '', degree: '', field: '', startDate: '', endDate: '', description: '' }]);
        break;
      case 'skills':
        block = skillsBlock([{ id: 'skill-' + Date.now(), name: '', level: 0 }]);
        break;
      case 'projects':
        block = projectsBlock([{ id: 'proj-' + Date.now(), name: '', description: [''], technologies: [], url: '' }]);
        break;
      case 'certifications':
        block = certificationsBlock([{ id: 'cert-' + Date.now(), name: '', issuer: '', date: '', url: '' }]);
        break;
      case 'languages':
        block = languagesBlock([{ id: 'lang-' + Date.now(), name: '', proficiency: '' }]);
        break;
      case 'custom-section':
        block = customSectionBlock('Custom Section', [{ id: 'item-' + Date.now(), content: '' }]);
        break;
      default:
        block = paragraphBlock('New block');
    }
    addBlockAfter(afterId, block);
    setShowMenu(null);
  }, [addBlockAfter]);

  if (!blocks.length) {
    return (
      <div style={{ textAlign: 'center', padding: '48px 24px', color: '#9ca3af' }}>
        <p style={{ fontSize: 14, marginBottom: 8, color: '#6b7280' }}>Your resume starts here</p>
        <p style={{ fontSize: 12, marginBottom: 24, color: '#9ca3af' }}>Add your first section to begin building your resume.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {BLOCK_TYPES.map((bt) => (
            <button
              key={bt.type}
              type="button"
              onClick={() => handleAddBlock('start', bt.type)}
              onMouseDown={(e) => e.preventDefault()}
              style={{
                padding: '6px 12px',
                borderRadius: 4,
                border: '1px solid #e5e7eb',
                background: '#fff',
                color: '#374151',
                fontSize: 12,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              + {bt.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <div>
          {blocks.map((block) => (
            <React.Fragment key={block.id}>
              <BlockWrapper
                block={block}
                onInsertBefore={() => setShowMenu({ type: 'before', id: block.id })}
                onInsertAfter={() => setShowMenu({ type: 'after', id: block.id })}
              />
              <InsertControl
                id={`insert-${block.id}`}
                onClick={() => setShowMenu({ type: 'after', id: block.id })}
              />
              {showMenu && showMenu.id === block.id && showMenu.type === 'after' && (
                <div
                  style={{
                    position: 'relative',
                    zIndex: 1000,
                    background: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: 8,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    padding: 8,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 6,
                    maxWidth: 320,
                    marginBottom: 8,
                  }}
                >
                  {BLOCK_TYPES.map((bt) => (
                    <button
                      key={bt.type}
                      type="button"
                      onClick={() => handleAddBlock(block.id, bt.type)}
                      onMouseDown={(e) => e.preventDefault()}
                      style={{
                        padding: '4px 10px',
                        borderRadius: 4,
                        border: '1px solid #e5e7eb',
                        background: '#fff',
                        color: '#374151',
                        fontSize: 11,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {bt.label}
                    </button>
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
          <div style={{ marginTop: 8 }}>
            <button
              type="button"
              onClick={() => setShowMenu({ type: 'after', id: 'end' })}
              onMouseDown={(e) => e.preventDefault()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 4,
                border: '1px dashed #d1d5db',
                background: '#fff',
                color: '#6366F1',
                fontSize: 13,
                cursor: 'pointer',
                fontFamily: 'inherit',
                width: '100%',
                justifyContent: 'center',
              }}
            >
              + Add block
            </button>
            {showMenu && showMenu.id === 'end' && (
              <div
                style={{
                  position: 'relative',
                  zIndex: 1000,
                  background: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 8,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  padding: 8,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  maxWidth: 320,
                  marginTop: 8,
                }}
              >
                {BLOCK_TYPES.map((bt) => (
                  <button
                    key={bt.type}
                    type="button"
                    onClick={() => {
                      const lastBlock = blocks[blocks.length - 1];
                      handleAddBlock(lastBlock?.id || 'start', bt.type);
                    }}
                    onMouseDown={(e) => e.preventDefault()}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 4,
                      border: '1px solid #e5e7eb',
                      background: '#fff',
                      color: '#374151',
                      fontSize: 11,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {bt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </SortableContext>
    </DndContext>
  );
};

export default BlockEditor;
