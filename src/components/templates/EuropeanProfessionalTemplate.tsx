import React from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { ResumeBlock, ResumeData } from '../../types';
import { useResume } from '../../hooks/useResume';
import EditableBlock from '../editor/EditableBlock';

const SIDEBAR_TYPES = new Set(['profile-image', 'profile', 'contact', 'personal-info', 'skills', 'languages']);

interface ColumnProps {
  blocks: ResumeBlock[];
  allBlocks: ResumeBlock[];
  columnId: string;
}

const styleInsertedBlock = (block: ResumeBlock): ResumeBlock => {
  const defaults: Record<string, Record<string, string | number>> = {
    heading: { fontSize: 15, fontWeight: '700', color: '#1675c1' },
    paragraph: { fontSize: 12, color: '#263746', lineHeight: 1.6 },
    'bullet-list': { fontSize: 12, color: '#263746', lineHeight: 1.6 },
    'numbered-list': { fontSize: 12, color: '#263746', lineHeight: 1.6 },
    summary: { fontSize: 16, fontWeight: '700', color: '#1675c1' },
    skills: { variant: 'european' },
  };
  return { ...block, style: { ...(defaults[block.type] || {}), ...(block.style || {}) } };
};

const styleEuropeanBlock = (block: ResumeBlock): ResumeBlock => {
  const styled = styleInsertedBlock(block);
  if (block.type === 'experience' || block.type === 'education' || block.type === 'skills' || block.type === 'languages' || block.type === 'projects' || block.type === 'certifications' || block.type === 'custom-section') {
    return { ...styled, style: { color: '#1675c1', ...(styled.style || {}) } };
  }
  return styled;
};

const Column: React.FC<ColumnProps> = ({ blocks, allBlocks, columnId }) => {
  const { addBlockAfter } = useResume();
  const { setNodeRef, isOver } = useDroppable({ id: columnId });

  return (
    <div
      ref={setNodeRef}
      style={{
        minHeight: 120,
        outline: isOver ? '2px solid #6366F1' : '1px dashed transparent',
        outlineOffset: '-1px',
        borderRadius: 2,
        transition: 'outline-color 150ms ease',

      }}
    >
      {blocks.length === 0 && isOver && (
        <div style={{  fontSize: 10, fontWeight: 700, color: '#6366F1', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>
          DROP HERE
        </div>
      )}
      <SortableContext items={blocks.map((block) => block.id)} strategy={verticalListSortingStrategy}>
        {blocks.map((block) => {
          const index = allBlocks.findIndex((candidate) => candidate.id === block.id);
          return (
            <EditableBlock
              key={block.id}
              block={styleEuropeanBlock(block)}
              onInsertBefore={(_, newBlock) => addBlockAfter(allBlocks[index - 1]?.id || 'start', styleInsertedBlock(newBlock))}
              onInsertAfter={(_, newBlock) => addBlockAfter(block.id, styleInsertedBlock(newBlock))}
            />
          );
        })}
      </SortableContext>
    </div>
  );
};

const inferColumn = (block: ResumeBlock): 'left' | 'right' => {
  if (block.layout?.column) return block.layout.column;
  return SIDEBAR_TYPES.has(block.type) ? 'left' : 'right';
};

const EuropeanProfessionalTemplate: React.FC<{ resume: ResumeData }> = ({ resume }) => {
  const { reorderBlocks } = useResume();
  const blocks = resume.blocks || [];
  const sidebarBlocks = blocks.filter((block) => inferColumn(block) === 'left');
  const mainBlocks = blocks.filter((block) => inferColumn(block) === 'right');

  return (
    <div className="european-professional" style={{ minHeight: '1123px', display: 'grid', gridTemplateColumns: '31% 69%', background: '#fff', color: '#263746', fontFamily: 'Poppins, Arial, sans-serif' }}>
      <aside className="european-professional__sidebar" style={{ background: '#dceefa', padding: '10px 12px 10px' }}>
        <Column blocks={sidebarBlocks} allBlocks={blocks} columnId="left-column" />
      </aside>
      <main className="european-professional__main" style={{ background: '#fff', padding: '6px 12px 6px' }}>
        <Column blocks={mainBlocks} allBlocks={blocks} columnId="right-column" />
      </main>
    </div>
  );
};

export default EuropeanProfessionalTemplate;
