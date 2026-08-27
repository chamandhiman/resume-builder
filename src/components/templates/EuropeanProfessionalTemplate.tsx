import React from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ResumeBlock, ResumeData } from '../../types';
import { useResume } from '../../hooks/useResume';
import EditableBlock from '../editor/EditableBlock';

const SIDEBAR_TYPES = new Set(['personal-info', 'skills', 'languages']);

interface ColumnProps {
  blocks: ResumeBlock[];
  allBlocks: ResumeBlock[];
}

const styleInsertedBlock = (block: ResumeBlock): ResumeBlock => {
  const defaults: Record<string, Record<string, string | number>> = {
    heading: { fontSize: 15, fontWeight: '700', color: '#1675c1' },
    paragraph: { fontSize: 12, color: '#263746', lineHeight: 1.6 },
    'bullet-list': { fontSize: 12, color: '#263746', lineHeight: 1.6 },
    'numbered-list': { fontSize: 12, color: '#263746', lineHeight: 1.6 },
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

const Column: React.FC<ColumnProps> = ({ blocks, allBlocks }) => {
  const { addBlockAfter } = useResume();

  return (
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
  );
};

const EuropeanProfessionalTemplate: React.FC<{ resume: ResumeData }> = ({ resume }) => {
  const { reorderBlocks } = useResume();
  const blocks = resume.blocks || [];
  const sidebarBlocks = blocks.filter((block) => SIDEBAR_TYPES.has(block.type));
  const mainBlocks = blocks.filter((block) => !SIDEBAR_TYPES.has(block.type));

  return (
    <div className="european-professional" style={{ minHeight: '1123px', display: 'grid', gridTemplateColumns: '31% 69%', background: '#fff', color: '#263746', fontFamily: 'Poppins, Arial, sans-serif' }}>
      <aside className="european-professional__sidebar" style={{ background: '#dceefa', padding: '12px 14px 12px' }}>
        <Column blocks={sidebarBlocks} allBlocks={blocks} />
      </aside>
      <main className="european-professional__main" style={{ background: '#fff', padding: '12px 16px 12px' }}>
        <Column blocks={mainBlocks} allBlocks={blocks} />
      </main>
    </div>
  );
};

export default EuropeanProfessionalTemplate;
