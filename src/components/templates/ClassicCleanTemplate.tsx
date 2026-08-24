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

interface Props {
  resume: ResumeData;
}

const ClassicCleanTemplate: React.FC<Props> = ({ resume }) => {
  const blocks = resume.blocks || [];
  const { reorderBlocks } = useResume();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    reorderBlocks(oldIndex, newIndex);
  };

  const personalBlocks = blocks.filter((b) => b.type === 'personal-info');
  const mainBlocks = blocks.filter((b) => b.type !== 'personal-info');

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div style={{ fontFamily: "'Times New Roman', Georgia, serif", background: '#fff', minHeight: '1123px', padding: '52px 56px', color: '#1F2937' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          {personalBlocks.map((block) => (
            <EditableBlock key={block.id} block={{ ...block, style: { ...(block.style || {}), variant: 'compact' } }} />
          ))}
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #1F2937', margin: '16px 0 24px' }} />

        <SortableContext items={mainBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <BlockList blocks={mainBlocks} />
        </SortableContext>
      </div>
    </DndContext>
  );
};

export default ClassicCleanTemplate;
