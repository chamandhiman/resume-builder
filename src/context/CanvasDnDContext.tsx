import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { DndContext, DragEndEvent, DragStartEvent, PointerSensor, KeyboardSensor, useSensor, useSensors, closestCenter, DragOverlay } from '@dnd-kit/core';
import { ResumeBlock, ResumeBlockType, generateId } from '../types';
import { useResume } from '../hooks/useResume';
import { headingBlock, paragraphBlock, bulletBlock, dividerBlock, spacerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, customSectionBlock, personalInfoBlock, profileBlock, contactBlock, profileImageBlock, socialLinksBlock, tableBlock, summaryBlock } from '../services/resumeBlocks';

export type InsertionPosition = 'before' | 'after' | 'inside' | 'end';

export interface CanvasDnDState {
  insertionTargetId: string | null;
  insertionPosition: InsertionPosition | null;
  activeDragId: string | null;
  dragOverCanvas: boolean;
}

export interface CanvasDnDContextValue extends CanvasDnDState {
  setInsertionTarget: (targetId: string | null, position: InsertionPosition | null) => void;
  setActiveDrag: (id: string | null) => void;
  setDragOverCanvas: (over: boolean) => void;
  clearInsertion: () => void;
  insertWidgetAt: (widgetType: string, targetBlockId: string | null, position: InsertionPosition, column?: 'left' | 'right', variantId?: string, newBlock?: ResumeBlock) => void;
}

const CanvasDnDContext = createContext<CanvasDnDContextValue | null>(null);

const inferColumnFromBlock = (block: ResumeBlock): 'left' | 'right' => {
  return block.layout?.column || 'right';
};

const createWidgetBlock = (type: string, variantId?: string): ResumeBlock => {
  switch (type) {
    case 'heading':
      return headingBlock('New Heading');
    case 'paragraph':
      return paragraphBlock('Add your text here. Click to edit.');
    case 'bullet-list':
      return bulletBlock('First bullet item');
    case 'numbered-list':
      return { id: generateId('blk'), type: 'numbered-list' as ResumeBlockType, content: ['First item', 'Second item', 'Third item'], style: {} };
    case 'divider':
      return dividerBlock();
    case 'spacer':
      return spacerBlock(16);
    case 'table':
      return tableBlock();
    case 'experience': {
      const b = experienceBlock([{ id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] }]);
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'education': {
      const b = educationBlock([{ id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' }]);
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'skills': {
      const b = skillsBlock([{ id: generateId('skill'), name: 'Skill Name', level: 3 }]);
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'projects': {
      const b = projectsBlock([{ id: generateId('proj'), name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' }]);
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'certifications': {
      const b = certificationsBlock([{ id: generateId('cert'), name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' }]);
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'languages': {
      const b = languagesBlock([{ id: generateId('lang'), name: 'Language', proficiency: 'Fluent' }]);
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'profile': {
      const b = profileBlock({ fullName: 'Your Name', jobTitle: 'Job Title' });
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'contact': {
      const b = contactBlock({ email: 'email@example.com', phone: '+1 (555) 123-4567', location: 'City, State' });
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'profile-image':
      return profileImageBlock({ photo: '' });
    case 'social-links': {
      const b = socialLinksBlock({ linkedin: 'linkedin.com/in/username', github: 'github.com/username', website: 'yourwebsite.com' });
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'personal-info': {
      const b = personalInfoBlock({ fullName: 'Your Name', jobTitle: 'Job Title', email: 'email@example.com', phone: '+1 (555) 123-4567', location: 'City, State', linkedin: '', github: '', website: '' });
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'summary': {
      const b = summaryBlock('Professional Summary', 'Add your professional summary here.');
      return variantId ? { ...b, style: { ...b.style, variant: variantId } } : b;
    }
    case 'custom-section':
      return customSectionBlock('New Section', [{ id: generateId('item'), content: 'Add your content here.' }]);
    default:
      return paragraphBlock('New block');
  }
};

export const CanvasDnDProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { resume, reorderBlocks, addBlockAfter, updateBlock } = useResume();
  const [insertionTargetId, setInsertionTargetId] = useState<string | null>(null);
  const [insertionPosition, setInsertionPosition] = useState<InsertionPosition | null>(null);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [dragOverCanvas, setDragOverCanvasState] = useState(false);

  const setInsertionTarget = useCallback((targetId: string | null, position: InsertionPosition | null) => {
    setInsertionTargetId(targetId);
    setInsertionPosition(position);
  }, []);

  const setActiveDrag = useCallback((id: string | null) => {
    setActiveDragId(id);
    if (!id) {
      setInsertionTargetId(null);
      setInsertionPosition(null);
      setDragOverCanvasState(false);
    }
  }, []);

  const setDragOverCanvas = useCallback((over: boolean) => {
    setDragOverCanvasState(over);
  }, []);

  const clearInsertion = useCallback(() => {
    setInsertionTargetId(null);
    setInsertionPosition(null);
  }, []);

  const insertWidgetAt = useCallback((widgetType: string, targetBlockId: string | null, position: InsertionPosition, column?: 'left' | 'right', variantId?: string, newBlock?: ResumeBlock) => {
    const block = newBlock || createWidgetBlock(widgetType, variantId);

    if (column) {
      block.layout = { column };
    } else if (targetBlockId) {
      const targetBlock = resume.blocks.find((b) => b.id === targetBlockId);
      if (targetBlock) {
        block.layout = { column: inferColumnFromBlock(targetBlock) };
      }
    }

    if (!targetBlockId) {
      addBlockAfter('end', block);
      return block.id;
    }
    if (position === 'after') {
      addBlockAfter(targetBlockId, block);
    } else {
      const targetIndex = resume.blocks.findIndex((b) => b.id === targetBlockId);
      const prevBlock = targetIndex > 0 ? resume.blocks[targetIndex - 1] : null;
      addBlockAfter(prevBlock ? prevBlock.id : 'start', block);
    }
    return block.id;
  }, [resume.blocks, addBlockAfter]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveDrag(event.active.id as string);
  }, [setActiveDrag]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDrag(null);
    clearInsertion();

    if (!over) return;

    const overId = over.id as string;
    const activeId = active.id as string;

    if (overId.endsWith('-before') || overId.endsWith('-after')) {
      const isBefore = overId.endsWith('-before');
      const targetBlockId = isBefore ? overId.slice(0, -7) : overId.slice(0, -6);
      const position: InsertionPosition = isBefore ? 'before' : 'after';

      if (activeId.startsWith('widget-')) {
        const dragData = (active.data.current as any) || {};
        const widgetType = dragData.widgetType;
        const variantId = dragData.variantId;
        const targetBlock = resume.blocks.find((b) => b.id === targetBlockId);
        const column = targetBlock ? inferColumnFromBlock(targetBlock) : undefined;
        insertWidgetAt(widgetType, targetBlockId, position, column, variantId);
      } else if (activeId !== overId) {
        const sourceBlockId = activeId;
        if (sourceBlockId === targetBlockId) return;

        const oldIndex = resume.blocks.findIndex((b) => b.id === sourceBlockId);
        const targetIndex = resume.blocks.findIndex((b) => b.id === targetBlockId);
        if (oldIndex === -1 || targetIndex === -1) return;

        const sourceBlock = resume.blocks[oldIndex];
        const targetBlock = resume.blocks[targetIndex];
        const targetColumn = inferColumnFromBlock(targetBlock);
        const sourceColumn = inferColumnFromBlock(sourceBlock);

        if (sourceColumn !== targetColumn) {
          updateBlock(sourceBlockId, { layout: { column: targetColumn } });
        }

        let newIndex = isBefore ? targetIndex : targetIndex + 1;
        if (oldIndex < newIndex) newIndex -= 1;
        reorderBlocks(oldIndex, newIndex);
      }
    } else if (overId === 'left-column' || overId === 'right-column') {
      if (activeId.startsWith('widget-')) {
        const dragData = (active.data.current as any) || {};
        const widgetType = dragData.widgetType;
        const variantId = dragData.variantId;
        const column = overId === 'left-column' ? 'left' : 'right';
        const columnBlocks = resume.blocks.filter((b) => inferColumnFromBlock(b) === column);
        const lastBlock = columnBlocks[columnBlocks.length - 1];
        insertWidgetAt(widgetType, lastBlock?.id || null, 'after', column, variantId);
      } else {
        const sourceBlockId = activeId;
        const oldIndex = resume.blocks.findIndex((b) => b.id === sourceBlockId);
        if (oldIndex === -1) return;

        const sourceBlock = resume.blocks[oldIndex];
        const sourceColumn = inferColumnFromBlock(sourceBlock);
        const targetColumn = overId === 'left-column' ? 'left' : 'right';

        if (sourceColumn !== targetColumn) {
          updateBlock(sourceBlockId, { layout: { column: targetColumn } });
        }

        const columnBlocks = resume.blocks.filter((b) => inferColumnFromBlock(b) === targetColumn);
        const lastBlock = columnBlocks[columnBlocks.length - 1];
        const targetBlockId = lastBlock?.id || null;
        const targetIndex = targetBlockId ? resume.blocks.findIndex((b) => b.id === targetBlockId) : resume.blocks.length;
        const newIndex = targetIndex >= 0 ? targetIndex + 1 : resume.blocks.length;

        if (oldIndex < newIndex) {
          reorderBlocks(oldIndex, newIndex - 1);
        } else {
          reorderBlocks(oldIndex, newIndex);
        }
      }
    } else if (overId !== activeId) {
      if (activeId.startsWith('widget-')) {
        const dragData = (active.data.current as any) || {};
        const widgetType = dragData.widgetType;
        const variantId = dragData.variantId;
        const targetBlock = resume.blocks.find((b) => b.id === overId);
        if (targetBlock) {
          const column = inferColumnFromBlock(targetBlock);
          insertWidgetAt(widgetType, targetBlock.id, 'after', column, variantId);
        }
      } else {
        const oldIndex = resume.blocks.findIndex((b) => b.id === activeId);
        const newIndex = resume.blocks.findIndex((b) => b.id === overId);
        if (oldIndex !== -1 && newIndex !== -1) {
          const sourceBlock = resume.blocks[oldIndex];
          const targetBlock = resume.blocks[newIndex];
          const targetColumn = inferColumnFromBlock(targetBlock);
          const sourceColumn = inferColumnFromBlock(sourceBlock);

          if (sourceColumn !== targetColumn) {
            updateBlock(activeId, { layout: { column: targetColumn } });
          }

          reorderBlocks(oldIndex, newIndex);
        }
      }
    }
  }, [resume.blocks, reorderBlocks, insertWidgetAt, setActiveDrag, clearInsertion, updateBlock]);

  const value = useMemo(() => ({
    insertionTargetId,
    insertionPosition,
    activeDragId,
    dragOverCanvas,
    setInsertionTarget,
    setActiveDrag,
    setDragOverCanvas,
    clearInsertion,
    insertWidgetAt,
  }), [insertionTargetId, insertionPosition, activeDragId, dragOverCanvas, setInsertionTarget, setActiveDrag, setDragOverCanvas, clearInsertion, insertWidgetAt]);

  return (
    <CanvasDnDContext.Provider value={value}>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        {children}
        <DragOverlay dropAnimation={null}>
          {activeDragId ? (
            <div style={{
              padding: '8px 12px',
              background: '#fff',
              border: '1px solid #6366F1',
              borderRadius: 4,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              fontSize: 12,
              fontWeight: 600,
              color: '#6366F1',
              whiteSpace: 'nowrap',
            }}>
              {typeof activeDragId === 'string' && activeDragId.startsWith('widget-') ? activeDragId.slice(7) : 'Moving...'}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </CanvasDnDContext.Provider>
  );
};

export function useCanvasDnD() {
  const ctx = useContext(CanvasDnDContext);
  if (!ctx) {
    return {
      insertionTargetId: null,
      insertionPosition: null,
      activeDragId: null,
      dragOverCanvas: false,
      setInsertionTarget: () => {},
      setActiveDrag: () => {},
      setDragOverCanvas: () => {},
      clearInsertion: () => {},
      insertWidgetAt: () => {},
    };
  }
  return ctx;
}