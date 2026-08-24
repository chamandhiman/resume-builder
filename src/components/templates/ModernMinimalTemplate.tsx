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

const ModernMinimalTemplate: React.FC<Props> = ({ resume }) => {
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
  const sidebarBlocks = blocks.filter((b) => ['skills', 'education'].includes(b.type));
  const mainBlocks = blocks.filter((b) => !['personal-info', 'skills', 'education'].includes(b.type));

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div style={{ fontFamily: getFontCss('inter'), background: '#fff', minHeight: '1123px', color: '#1a1a1a' }}>
        <div style={{ padding: '48px 52px 20px' }}>
          {personalBlocks.map((block) => (
            <EditableBlock key={block.id} block={{ ...block, style: { ...(block.style || {}), variant: 'compact' } }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '36px', padding: '0 52px' }}>
          <div style={{ borderRight: '1px solid #F3F4F6', paddingRight: '24px' }}>
            <SortableContext items={sidebarBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
              <BlockList blocks={sidebarBlocks} />
            </SortableContext>
          </div>
          <div style={{ paddingLeft: '24px' }}>
            <SortableContext items={mainBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
              <BlockList blocks={mainBlocks} />
            </SortableContext>
          </div>
        </div>
      </div>
    </DndContext>
  );
};

export default ModernMinimalTemplate;

