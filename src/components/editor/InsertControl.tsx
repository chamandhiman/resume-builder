import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Type, List, Layout, Briefcase, GraduationCap, Wrench, FolderOpen, Award, Languages, FileText } from 'lucide-react';
import { useResume } from '../../hooks/useResume';
import { headingBlock, paragraphBlock, bulletBlock, dividerBlock, spacerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, customSectionBlock, personalInfoBlock } from '../../services/resumeBlocks';
import { ResumeBlockType, generateId } from '../../types';

interface InsertControlProps {
  afterId?: string | 'start';
  onInsert?: (data: { type: ResumeBlockType; afterId: string | 'start'; block: any }) => void;
  id?: string;
  onClick?: () => void;
}

export const INSERT_GROUPS = [
  {
    label: 'TEXT',
    items: [
      { label: 'Heading', type: 'heading' as ResumeBlockType, create: () => headingBlock('New Heading') },
      { label: 'Paragraph', type: 'paragraph' as ResumeBlockType, create: () => paragraphBlock('Lorem ipsum dolor sit amet, consectetur adipiscing elit. Add your content here.') },
    ],
  },
  {
    label: 'LISTS',
    items: [
      { label: 'Bullet List', type: 'bullet-list' as ResumeBlockType, create: () => bulletBlock('First bullet item') },
      { label: 'Numbered List', type: 'numbered-list' as ResumeBlockType, create: () => ({ id: '', type: 'numbered-list' as ResumeBlockType, content: ['First item', 'Second item', 'Third item'], style: {} }) },
    ],
  },
  {
    label: 'STRUCTURE',
    items: [
      { label: 'Divider', type: 'divider' as ResumeBlockType, create: () => dividerBlock() },
      { label: 'Spacer', type: 'spacer' as ResumeBlockType, create: () => spacerBlock(16) },
      { label: 'Table', type: 'table' as ResumeBlockType, create: () => ({ id: '', type: 'table' as ResumeBlockType, title: 'Table', content: { rows: Array.from({ length: 3 }, () => ({ id: generateId('row'), cells: Array.from({ length: 3 }, () => ({ id: generateId('cell'), content: '' })) })), showBorders: false, borderWidth: 1, borderColor: '#000000', cellPadding: 'medium' }, style: {} }) },
    ],
  },
  {
    label: 'RESUME SECTIONS',
    items: [
      { label: 'Experience', type: 'experience' as ResumeBlockType, create: () => experienceBlock([{ id: '', company: 'Company Name', position: 'Job Title', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] }]) },
      { label: 'Education', type: 'education' as ResumeBlockType, create: () => educationBlock([{ id: '', institution: 'University Name', degree: 'Degree / Program', startDate: '2020', endDate: '2024', description: '' }]) },
      { label: 'Skills', type: 'skills' as ResumeBlockType, create: () => skillsBlock([{ id: '', name: 'React', level: 5 }, { id: '', name: 'TypeScript', level: 5 }, { id: '', name: 'JavaScript', level: 4 }, { id: '', name: 'Node.js', level: 4 }]) },
      { label: 'Projects', type: 'projects' as ResumeBlockType, create: () => projectsBlock([{ id: '', name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' }]) },
      { label: 'Certifications', type: 'certifications' as ResumeBlockType, create: () => certificationsBlock([{ id: '', name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' }]) },
      { label: 'Languages', type: 'languages' as ResumeBlockType, create: () => languagesBlock([{ id: '', name: 'English', proficiency: 'Fluent' }, { id: '', name: 'Spanish', proficiency: 'Intermediate' }]) },
      { label: 'Custom Section', type: 'custom-section' as ResumeBlockType, create: () => customSectionBlock('New Section', [{ id: '', content: 'Add your content here.' }]) },
    ],
  },
];

const InsertControl: React.FC<InsertControlProps> = ({ afterId, onInsert, id, onClick }) => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const { addBlockAfter } = useResume();

  const handleToggle = () => {
    if (onClick) {
      onClick();
    } else {
      setOpen((prev) => !prev);
    }
  };

  const handleSelect = (option: { type: ResumeBlockType; create: () => any }) => {
    const block = option.create();
    if (onInsert) {
      onInsert({ type: block.type, afterId: afterId || 'start', block });
    } else {
      addBlockAfter(afterId || 'start', block);
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && menuRef.current.contains(e.target as Node)) return;
      if (buttonRef.current && buttonRef.current.contains(e.target as Node)) return;
      setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="editor-only" style={{ position: 'relative', display: 'flex', justifyContent: 'center', margin: '2px 0' }}>
      <button
        ref={buttonRef}
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleToggle}
        style={{
          width: 24,
          height: 24,
          borderRadius: '50%',
          border: '1px solid #e5e7eb',
          background: '#fff',
          color: '#6366F1',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: 0,
          transition: 'opacity 150ms',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
        onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}
      >
        <Plus size={12} />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              zIndex: 100000,
              background: '#1a1a1a',
              border: '1px solid #333',
              borderRadius: 10,
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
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
                    onClick={() => handleSelect(option)}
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
                    <span style={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.7 }}>
                      {option.type === 'heading' && <Type size={14} />}
                      {option.type === 'paragraph' && <Type size={14} />}
                      {option.type === 'bullet-list' && <List size={14} />}
                      {option.type === 'numbered-list' && <List size={14} />}
                      {option.type === 'divider' && <Layout size={14} />}
                      {option.type === 'spacer' && <Layout size={14} />}
                      {option.type === 'experience' && <Briefcase size={14} />}
                      {option.type === 'education' && <GraduationCap size={14} />}
                      {option.type === 'skills' && <Wrench size={14} />}
                      {option.type === 'projects' && <FolderOpen size={14} />}
                      {option.type === 'certifications' && <Award size={14} />}
                      {option.type === 'languages' && <Languages size={14} />}
                      {option.type === 'custom-section' && <FileText size={14} />}
                    </span>
                    {option.label}
                  </button>
                ))}
              </div>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
};

export default InsertControl;
