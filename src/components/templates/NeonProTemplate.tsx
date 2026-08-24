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

const NeonProTemplate: React.FC<Props> = ({ resume }) => {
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
  const sidebarBlocks = blocks.filter((b) => ['skills', 'education', 'languages', 'certifications'].includes(b.type));
  const mainBlocks = blocks.filter((b) => !['personal-info', 'skills', 'education', 'languages', 'certifications'].includes(b.type));

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div style={{ fontFamily: getFontCss('poppins'), background: '#fff', minHeight: '1123px', display: 'flex' }}>
        <div style={{ width: '240px', background: '#F8FAFC', padding: '28px 20px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '24px', borderRight: '1px solid #E5E7EB' }}>
          {personalBlocks.map((block) => (
            <EditableBlock key={block.id} block={{ ...block, style: { ...(block.style || {}), variant: 'compact' } }} />
          ))}
          <SortableContext items={sidebarBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <BlockList blocks={sidebarBlocks} />
          </SortableContext>
        </div>

        <div style={{ flex: 1, padding: '28px 28px', background: '#fff' }}>
          <SortableContext items={mainBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <BlockList blocks={mainBlocks} />
          </SortableContext>
        </div>
      </div>
    </DndContext>
  );
};

export default NeonProTemplate;

