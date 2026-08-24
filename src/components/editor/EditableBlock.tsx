import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Copy, Trash2, Plus, ArrowUp, ArrowDown } from 'lucide-react';
import { ResumeBlock, ResumeBlockType, generateId } from '../../types';
import { BlockRenderer } from './BlockRenderers';
import { useResume } from '../../hooks/useResume';
import { headingBlock, paragraphBlock, bulletBlock, dividerBlock, spacerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, customSectionBlock, personalInfoBlock } from '../../services/resumeBlocks';
import { INSERT_GROUPS } from './InsertControl';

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
  { label: 'Experience', type: 'experience', create: () => experienceBlock([{ id: '', company: 'Company Name', position: 'Job Title', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] }]) },
  { label: 'Education', type: 'education', create: () => educationBlock([{ id: '', institution: 'University Name', degree: 'Degree / Program', startDate: '2020', endDate: '2024', description: '' }]) },
  { label: 'Skills', type: 'skills', create: () => skillsBlock([{ id: '', name: 'React', level: 5 }, { id: '', name: 'TypeScript', level: 5 }, { id: '', name: 'JavaScript', level: 4 }, { id: '', name: 'Node.js', level: 4 }]) },
  { label: 'Projects', type: 'projects', create: () => projectsBlock([{ id: '', name: 'Project Name', description: 'Describe your project, technologies used, and results here.', technologies: [], url: '' }]) },
  { label: 'Certifications', type: 'certifications', create: () => certificationsBlock([{ id: '', name: 'Certification Name', issuer: 'Issuing Organization', date: '2024' }]) },
  { label: 'Languages', type: 'languages', create: () => languagesBlock([{ id: '', name: 'English', proficiency: 'Fluent' }, { id: '', name: 'Spanish', proficiency: 'Intermediate' }]) },
  { label: 'Custom Section', type: 'custom-section', create: () => customSectionBlock('New Section', [{ id: '', content: 'Add your content here.' }]) },
];

const EditableBlock: React.FC<EditableBlockProps> = ({ block, onInsertBefore, onInsertAfter, isNew }) => {
  const [hovered, setHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [toolbarPos, setToolbarPos] = useState<{ top: number; left: number } | null>(null);
  const { deleteBlock, duplicateBlock, addBlockAfter } = useResume();
  const rootRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  const clearHideTimer = () => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  const scheduleHide = () => {
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      setHovered(false);
      hideTimerRef.current = null;
    }, 80);
  };

  const cancelScheduledHide = () => {
    clearHideTimer();
    hideTimerRef.current = null;
  };

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform && { x: transform.x, y: transform.y, scaleX: 1, scaleY: 1 }),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: 'relative',
  };

  useEffect(() => {
    return () => {
      clearHideTimer();
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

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
      highlightTimerRef.current = setTimeout(() => {}, 2000);
      return () => {
        clearTimeout(timer);
        if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      };
    }
  }, [isNew]);

  const handleDuplicate = () => {
    duplicateBlock(block.id);
  };

  const handleDelete = () => {
    deleteBlock(block.id);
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
    setShowMenu(false);
  };

  const handleInsertBefore = (type: ResumeBlockType) => {
    const option = BLOCK_INSERT_OPTIONS.find(o => o.type === type);
    if (option && onInsertBefore) {
      const newBlock = option.create();
      onInsertBefore(type, newBlock);
    }
  };

  const updateToolbarPosition = () => {
    if (!rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const toolbarHeight = 32;
    let top = rect.top - toolbarHeight;
    let left = rect.right - 200;
    if (top < 8) top = rect.bottom + 4;
    if (left < 8) left = 8;
    if (left + 200 > window.innerWidth) left = window.innerWidth - 208;
    setToolbarPos({ top, left });
  };

  useEffect(() => {
    if (hovered) {
      updateToolbarPosition();
      window.addEventListener('scroll', updateToolbarPosition, true);
      window.addEventListener('resize', updateToolbarPosition);
      return () => {
        window.removeEventListener('scroll', updateToolbarPosition, true);
        window.removeEventListener('resize', updateToolbarPosition);
      };
    }
  }, [hovered]);

  const handleBlockMouseEnter = () => {
    cancelScheduledHide();
    setHovered(true);
  };

  const handleBlockMouseLeave = () => {
    scheduleHide();
  };

  const handleToolbarMouseEnter = () => {
    cancelScheduledHide();
  };

  const handleToolbarMouseLeave = () => {
    scheduleHide();
  };

  return (
    <div
      ref={(node) => {
        setNodeRef(node);
        (rootRef as any).current = node;
      }}
      style={style}
      data-block-id={block.id}
      onMouseEnter={handleBlockMouseEnter}
      onMouseLeave={handleBlockMouseLeave}
    >
      {/* Floating control bar - positioned absolutely to avoid layout shift */}
      {hovered && toolbarPos &&
        createPortal(
          <div
            ref={toolbarRef}
            onMouseEnter={handleToolbarMouseEnter}
            onMouseLeave={handleToolbarMouseLeave}
            style={{
              position: 'fixed',
              top: toolbarPos.top,
              left: toolbarPos.left,
              zIndex: 100000,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 2,
              background: '#1a1a1a',
              borderRadius: 8,
              padding: '3px 5px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
              border: '1px solid #333',
            }}
          >
            <div
              {...attributes}
              {...listeners}
              style={{
                display: 'flex',
                alignItems: 'center',
                cursor: 'grab',
                color: '#fff',
                padding: '2px 3px',
                borderRadius: 4,
                opacity: 0.9,
              }}
              title="Drag to move"
            >
              <GripVertical size={12} />
            </div>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const type = prompt('Block type to insert above:\nheading, paragraph, bullet-list, experience, education, skills, projects, certifications, languages, custom-section') as ResumeBlockType;
                if (type) handleInsertBefore(type);
              }}
              title="Add above"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#fff',
                cursor: 'pointer',
                padding: '2px 3px',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                opacity: 0.9,
              }}
            >
              <ArrowUp size={12} />
            </button>

            <div style={{ position: 'relative' }}>
              <button
                ref={menuButtonRef}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowMenu((prev) => !prev)}
                title="Add block"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer',
                  padding: '2px 3px',
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  opacity: 0.9,
                }}
              >
                <Plus size={12} />
              </button>
              {showMenu &&
                createPortal(
                  <div
                    style={{
                      position: 'fixed',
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
                    {INSERT_GROUPS.map((group) => (
                      <div key={group.label} style={{ marginBottom: 4 }}>
                        <div style={{ padding: '4px 12px', fontSize: 10, fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {group.label}
                        </div>
                        {group.items.map((option) => (
                          <button
                            key={option.label}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleInsert(option.type)}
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
                    ))}
                  </div>,
                  document.body
                )}
            </div>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {}}
              title="Move down"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#fff',
                cursor: 'pointer',
                padding: '2px 3px',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                opacity: 0.9,
              }}
            >
              <ArrowDown size={12} />
            </button>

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
                padding: '2px 3px',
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
                padding: '2px 3px',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                opacity: 0.9,
              }}
            >
              <Trash2 size={12} />
            </button>
          </div>,
          document.body
        )
      }

      {/* Block content with optional highlight */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          ...(isNew
            ? {
                animation: 'block-insert-highlight 2s ease-out',
                borderRadius: 4,
              }
            : {}),
        }}
      >
        <BlockRenderer block={block} />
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
  );
};

export default EditableBlock;
