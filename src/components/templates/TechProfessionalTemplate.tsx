import React from 'react';
import { ResumeData } from '../../types';
import EditableBlock from '../editor/EditableBlock';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useResume } from '../../hooks/useResume';
import BlockList from '../editor/BlockList';
import { getFontCss } from '../../config/fonts';

interface Props {
  resume: ResumeData;
}

const TechProfessionalTemplate: React.FC<Props> = ({ resume }) => {
  const blocks = resume.blocks || [];
  const { reorderBlocks } = useResume();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id !== over.id) return;

    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    reorderBlocks(oldIndex, newIndex);
  };

  const personalBlocks = blocks.filter((b) => b.type === 'personal-info');
  const mainBlocks = blocks.filter((b) => b.type !== 'personal-info');

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div style={{ padding: '20px 24px', minHeight: '1123px', fontFamily: `${getFontCss('inter')}, 'Courier New', monospace`, background: '#fff', color: '#1a1a1a' }}>
        <div style={{ borderLeft: '4px solid #10B981', paddingLeft: '16px', marginBottom: '20px' }}>
          {personalBlocks.map((block) => (
            <EditableBlock key={block.id} block={{ ...block, style: { ...(block.style || {}), variant: 'compact' } }} />
          ))}
        </div>

        <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '16px' }}>
          <SortableContext items={mainBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <BlockList blocks={mainBlocks} />
          </SortableContext>
        </div>
      </div>
    </DndContext>
  );
};

export default TechProfessionalTemplate;

