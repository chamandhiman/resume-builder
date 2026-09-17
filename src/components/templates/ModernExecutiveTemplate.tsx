import React, { useState } from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { ResumeBlock, ResumeData } from '../../types';
import { useResume } from '../../hooks/useResume';
import EditableBlock from '../editor/EditableBlock';
import EditableText from '../common/EditableText';

const ACCENT = '#C9A961';

const CONTACT_FIELDS = [
  { key: 'phone', label: 'Phone', icon: '📞', placeholder: '+1 (555) 123-4567' },
  { key: 'email', label: 'Email', icon: '✉', placeholder: 'email@example.com' },
  { key: 'location', label: 'Location', icon: '📍', placeholder: 'City, State, Country' },
  { key: 'website', label: 'Website', icon: '🌐', placeholder: 'www.example.com' },
  { key: 'linkedin', label: 'LinkedIn', icon: 'in', placeholder: 'linkedin.com/in/username' },
  { key: 'github', label: 'GitHub', icon: 'GH', placeholder: 'github.com/username' },
] as const;

const styleModernBlock = (block: ResumeBlock): ResumeBlock => {
  const variantMap: Record<string, string> = {
    experience: 'timeline',
    skills: 'tags',
    projects: 'cards',
    education: 'simple',
    certifications: 'compact',
    languages: 'levels',
    'social-links': 'icons',
    contact: 'inline',
    profile: 'simple',
    summary: 'accent',
  };
  const variant = variantMap[block.type];
  if (!variant) return block;
  const currentStyle = { ...(block.style || {}) };
  if (currentStyle.variant === variant) return block;
  return { ...block, style: { ...currentStyle, variant } };
};

const Column: React.FC<{ blocks: ResumeBlock[]; allBlocks: ResumeBlock[]; columnId: string }> = ({ blocks, allBlocks, columnId }) => {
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
        <div style={{ fontSize: 10, fontWeight: 700, color: '#6366F1', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'center' }}>DROP HERE</div>
      )}
      <SortableContext items={blocks.map((block) => block.id)} strategy={verticalListSortingStrategy}>
        {blocks.map((block) => {
          const index = allBlocks.findIndex((candidate) => candidate.id === block.id);
          return (
            <EditableBlock
              key={block.id}
              block={styleModernBlock(block)}
              onInsertBefore={(_, newBlock) => addBlockAfter(allBlocks[index - 1]?.id || 'start', styleModernBlock(newBlock))}
              onInsertAfter={(_, newBlock) => addBlockAfter(block.id, styleModernBlock(newBlock))}
            />
          );
        })}
      </SortableContext>
    </div>
  );
};

const ModernExecutiveTemplate: React.FC<{ resume: ResumeData }> = ({ resume }) => {
  const { updatePersonalInfo, addBlockAfter } = useResume();
  const blocks = resume.blocks || [];
  const personalInfo = resume.personalInfo || {};

  const [showAddMenu, setShowAddMenu] = useState(false);

  const headerTypes = new Set(['profile', 'contact', 'profile-image', 'social-links']);
  const mainTypes = new Set(['summary', 'experience', 'education', 'projects', 'certifications', 'custom-section']);
  const footerTypes = new Set(['skills', 'languages']);

  const headerBlocks = blocks.filter((b) => headerTypes.has(b.type));
  const mainBlocks = blocks.filter((b) => mainTypes.has(b.type));
  const footerBlocks = blocks.filter((b) => footerTypes.has(b.type));
  const remainingBlocks = blocks.filter((b) => !headerTypes.has(b.type) && !mainTypes.has(b.type) && !footerTypes.has(b.type));

  const renderBlocks = (items: ResumeBlock[]) =>
    items.map((block) => {
      const index = blocks.findIndex((candidate) => candidate.id === block.id);
      return (
        <EditableBlock
          key={block.id}
          block={styleModernBlock(block)}
          onInsertBefore={(_, newBlock) => addBlockAfter(blocks[index - 1]?.id || 'start', styleModernBlock(newBlock))}
          onInsertAfter={(_, newBlock) => addBlockAfter(block.id, styleModernBlock(newBlock))}
        />
      );
    });

  return (
    <div className="modern-executive" style={{ minHeight: '1123px', background: '#ffffff', color: '#0f172a', fontFamily: 'Poppins, Arial, sans-serif', padding: '32px 36px' }}>
      <div style={{ textAlign: 'center', margin: '10px 0 14px' }}>
        <EditableText
          value={personalInfo.fullName || 'Your Name'}
          onChange={(v) => updatePersonalInfo({ fullName: v })}
          tag="h1"
          style={{ fontSize: 26, fontWeight: 700, color: '#0f172a', textAlign: 'center', letterSpacing: '1.5px', textTransform: 'uppercase', margin: 0, outline: 'none' }}
        />
        <EditableText
          value={personalInfo.jobTitle || 'Job Title'}
          onChange={(v) => updatePersonalInfo({ jobTitle: v })}
          tag="p"
          style={{ fontSize: 11, color: ACCENT, textAlign: 'center', letterSpacing: '2.5px', textTransform: 'uppercase', marginTop: 4, outline: 'none' }}
        />
        <div style={{ width: 60, height: 2, background: ACCENT, margin: '10px auto 0' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 6, fontSize: 10.5, color: '#475569', marginBottom: 6, padding: '0 20px' }}>
        {CONTACT_FIELDS.map(({ key, icon, placeholder }) => {
          const value = personalInfo[key] || '';
          if (!value) return null;
          return (
            <span key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span style={{ flexShrink: 0 }}>{icon}</span>
              <EditableText
                value={value}
                onChange={(v) => updatePersonalInfo({ [key]: v })}
                tag="span"
                style={{ fontSize: 10.5, color: '#475569', outline: 'none', textAlign: 'center', minWidth: 20, overflowWrap: 'anywhere', wordBreak: 'break-word' }}
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => updatePersonalInfo({ [key]: '' })}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: 12, padding: 0, marginLeft: 2, lineHeight: 1, flexShrink: 0 }}
                title={`Remove ${placeholder}`}
              >
                ×
              </button>
            </span>
          );
        })}
        <span style={{ position: 'relative', display: 'inline-flex' }}>
          <button
            type="button"
            onClick={() => setShowAddMenu((prev) => !prev)}
            onMouseDown={(e) => e.preventDefault()}
            style={{ background: 'none', border: 'none', color: ACCENT, cursor: 'pointer', fontSize: 14, padding: '0 4px', lineHeight: 1 }}
            title="Add contact field"
          >
            +
          </button>
          {showAddMenu && (
            <div style={{ position: 'absolute', top: '100%', left: 0, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 4, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', padding: 4, zIndex: 10, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 140 }}>
              {CONTACT_FIELDS.filter(({ key }) => !personalInfo[key]).map(({ key, label, icon, placeholder }) => (
                <button
                  key={key}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { updatePersonalInfo({ [key]: '' } as any); setShowAddMenu(false); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, padding: '4px 8px', textAlign: 'left', color: '#334155', whiteSpace: 'nowrap' }}
                >
                  {icon} {label}
                </button>
              ))}
            </div>
          )}
        </span>
      </div>

      <div>{renderBlocks(mainBlocks)}</div>
      {(footerBlocks.length > 0 || remainingBlocks.length > 0) && (
        <div style={{ marginTop: 24 }}>
          {renderBlocks([...footerBlocks, ...remainingBlocks])}
        </div>
      )}
    </div>
  );
};

export default ModernExecutiveTemplate;
