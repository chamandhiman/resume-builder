import React from 'react';
import { ResumeBlock } from '../../types';
import EditableText from '../common/EditableText';
import { generateId } from '../../types';
import { useResume } from '../../hooks/useResume';

interface BlockRendererProps {
  block: ResumeBlock;
}

export const BlockRenderer: React.FC<BlockRendererProps> = ({ block }) => {
  const { updateBlock, updateBlockContent, addItemToBlock, updateItemInBlock, deleteItemFromBlock, deleteBlock, addBlockAfter } = useResume();

  switch (block.type) {
    case 'heading': {
      const text = (block.content as string) || '';
      if (!text.trim()) return null;
      const baseStyle = { fontSize: 18, fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px', outline: 'none' } as React.CSSProperties;
      const mergedStyle = { ...baseStyle, ...(block.style || {}) };
      return (
        <EditableText
          value={text}
          onChange={(v) => updateBlockContent(block.id, v)}
          tag="h2"
          style={mergedStyle}
          onEnter={() => {
            const sel = window.getSelection();
            const el = document.activeElement as HTMLElement | null;
            let splitIndex = text.length;
            if (el && sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).startContainer)) {
              const range = sel.getRangeAt(0);
              const preRange = range.cloneRange();
              preRange.selectNodeContents(el);
              preRange.setEnd(range.startContainer, range.startOffset);
              splitIndex = preRange.toString().length;
            }
            const before = text.slice(0, splitIndex);
            const after = text.slice(splitIndex);
            updateBlockContent(block.id, before);
            addBlockAfter(block.id, { id: '', type: 'paragraph', content: after, style: { fontSize: 12, color: '#333', lineHeight: 1.6 } });
          }}
          onBackspaceEmpty={() => deleteBlock(block.id)}
        />
      );
    }

    case 'paragraph': {
      const text = (block.content as string) || '';
      if (!text.trim()) return null;
      const baseStyle = { fontSize: 12, color: '#333', lineHeight: 1.6, margin: '0 0 8px', outline: 'none' } as React.CSSProperties;
      const mergedStyle = { ...baseStyle, ...(block.style || {}) };
      return (
        <EditableText
          value={text}
          onChange={(v) => updateBlockContent(block.id, v)}
          tag="p"
          multiline
          style={mergedStyle}
          onEnter={() => {
            const sel = window.getSelection();
            const el = document.activeElement as HTMLElement | null;
            let splitIndex = text.length;
            if (el && sel && sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).startContainer)) {
              const range = sel.getRangeAt(0);
              const preRange = range.cloneRange();
              preRange.selectNodeContents(el);
              preRange.setEnd(range.startContainer, range.startOffset);
              splitIndex = preRange.toString().length;
            }
            const before = text.slice(0, splitIndex);
            const after = text.slice(splitIndex);
            updateBlockContent(block.id, before);
            addBlockAfter(block.id, { id: '', type: 'paragraph', content: after, style: { fontSize: 12, color: '#333', lineHeight: 1.6 } });
          }}
          onBackspaceEmpty={() => deleteBlock(block.id)}
        />
      );
    }

    case 'bullet-list': {
      const items = Array.isArray(block.content) ? (block.content as string[]) : [];
      const nonEmptyItems = items.filter((item) => item.trim() !== '');
      if (nonEmptyItems.length === 0) {
        return null;
      }
      return (
        <ul style={{ paddingLeft: 20, margin: '0 0 8px' }}>
          {nonEmptyItems.map((item, idx) => (
            <li key={item || idx} style={{ fontSize: 12, color: '#333', lineHeight: 1.6, marginBottom: 4, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <EditableText
                value={item}
                onChange={(v) => {
                  const trimmed = v.trim();
                  if (trimmed === '') {
                    deleteItemFromBlock(block.id, idx);
                  } else {
                    updateItemInBlock(block.id, idx, trimmed);
                  }
                }}
                tag="span"
                style={{ fontSize: 12, color: '#333', lineHeight: 1.6, flex: 1 }}
              />
              <button
                type="button"
                onClick={() => deleteItemFromBlock(block.id, idx)}
                onMouseDown={(e) => e.preventDefault()}
                style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 0, flexShrink: 0 }}
              >
                ×
              </button>
            </li>
          ))}
          <li style={{ fontSize: 12, color: '#999', listStyle: 'none', marginTop: 4 }}>
            <button
              type="button"
              onClick={() => addItemToBlock(block.id, '')}
              onMouseDown={(e) => e.preventDefault()}
              style={{ background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: 12, padding: 0 }}
            >
              + Add item
            </button>
          </li>
        </ul>
      );
    }

    case 'numbered-list': {
      const items = Array.isArray(block.content) ? (block.content as string[]) : [];
      const nonEmptyItems = items.filter((item) => item.trim() !== '');
      if (nonEmptyItems.length === 0) {
        return null;
      }
      return (
        <ol style={{ paddingLeft: 20, margin: '0 0 8px' }}>
          {nonEmptyItems.map((item, idx) => (
            <li key={item || idx} style={{ fontSize: 12, color: '#333', lineHeight: 1.6, marginBottom: 4, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <EditableText
                value={item}
                onChange={(v) => {
                  const trimmed = v.trim();
                  if (trimmed === '') {
                    deleteItemFromBlock(block.id, idx);
                  } else {
                    updateItemInBlock(block.id, idx, trimmed);
                  }
                }}
                tag="span"
                style={{ fontSize: 12, color: '#333', lineHeight: 1.6, flex: 1 }}
              />
              <button
                type="button"
                onClick={() => deleteItemFromBlock(block.id, idx)}
                onMouseDown={(e) => e.preventDefault()}
                style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 0, flexShrink: 0 }}
              >
                ×
              </button>
            </li>
          ))}
          <li style={{ fontSize: 12, color: '#999', listStyle: 'none', marginTop: 4 }}>
            <button
              type="button"
              onClick={() => addItemToBlock(block.id, '')}
              onMouseDown={(e) => e.preventDefault()}
              style={{ background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: 12, padding: 0 }}
            >
              + Add item
            </button>
          </li>
        </ol>
      );
    }

    case 'divider':
      return (
        <hr
          style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '10px 0' }}
        />
      );

    case 'spacer': {
      const height = typeof block.content === 'object' && block.content && typeof (block.content as any).height === 'number'
        ? (block.content as any).height
        : 16;
      return (
        <div style={{ height, background: 'transparent' }} />
      );
    }

    case 'experience': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Experience';
      return (
        <div>
          <EditableText
            value={title}
            onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
            tag="h3"
            style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', margin: '0 0 12px', outline: 'none' }}
          />
          {items.map((item, idx) => (
            <div key={item.id || idx} style={{ marginBottom: 16, paddingLeft: 12, borderLeft: '2px solid #e5e7eb', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <div style={{ flex: 1 }}>
                  <EditableText
                    value={item.position || ''}
                    onChange={(v) => updateItemInBlock(block.id, idx, { ...item, position: v })}
                    tag="div"
                    style={{ fontSize: 13, fontWeight: '600', color: '#111', outline: 'none' }}
                  />
                  <EditableText
                    value={item.company || ''}
                    onChange={(v) => updateItemInBlock(block.id, idx, { ...item, company: v })}
                    tag="div"
                    style={{ fontSize: 12, color: '#555', marginTop: 2, outline: 'none' }}
                  />
                  {item.location ? (
                    <EditableText
                      value={item.location}
                      onChange={(v) => updateItemInBlock(block.id, idx, { ...item, location: v })}
                      tag="div"
                      style={{ fontSize: 11, color: '#888', marginTop: 2, outline: 'none' }}
                    />
                  ) : null}
                </div>
                <span style={{ fontSize: 11, color: '#6366F1', fontWeight: '600', whiteSpace: 'nowrap', marginLeft: 8 }}>
                  {item.startDate} – {item.current ? 'Present' : item.endDate}
                </span>
              </div>
              <ul style={{ paddingLeft: 16, margin: 0 }}>
                {(item.description || []).map((desc: string, dIdx: number) => (
                  <li key={dIdx} style={{ fontSize: 12, color: '#333', lineHeight: 1.6, marginBottom: 2 }}>
                    <EditableText
                      value={desc}
                      onChange={(v) => {
                        const newDesc = [...(item.description || [])];
                        newDesc[dIdx] = v;
                        updateItemInBlock(block.id, idx, { ...item, description: newDesc });
                      }}
                      tag="span"
                      style={{ fontSize: 12, color: '#333', lineHeight: 1.6, outline: 'none' }}
                    />
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => deleteItemFromBlock(block.id, idx)}
                onMouseDown={(e) => e.preventDefault()}
                style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addItemToBlock(block.id, { id: generateId('exp'), company: '', position: '', location: '', startDate: '', endDate: '', current: true, description: [''] })}
            onMouseDown={(e) => e.preventDefault()}
            style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}
          >
            + Add experience
          </button>
        </div>
      );
    }

    case 'education': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Education';
      return (
        <div>
          <EditableText
            value={title}
            onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
            tag="h3"
            style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', margin: '0 0 12px', outline: 'none' }}
          />
          {items.map((item, idx) => (
            <div key={item.id || idx} style={{ marginBottom: 10, position: 'relative' }}>
              <EditableText
                value={item.degree || ''}
                onChange={(v) => updateItemInBlock(block.id, idx, { ...item, degree: v })}
                tag="div"
                style={{ fontSize: 13, fontWeight: '600', color: '#111', outline: 'none' }}
              />
              <EditableText
                value={item.institution || ''}
                onChange={(v) => updateItemInBlock(block.id, idx, { ...item, institution: v })}
                tag="div"
                style={{ fontSize: 12, color: '#555', marginTop: 2, outline: 'none' }}
              />
              {item.field ? (
                <EditableText
                  value={item.field}
                  onChange={(v) => updateItemInBlock(block.id, idx, { ...item, field: v })}
                  tag="span"
                  style={{ fontSize: 11, color: '#888', outline: 'none' }}
                />
              ) : null}
              <span style={{ fontSize: 11, color: '#6366F1', fontWeight: '600', whiteSpace: 'nowrap', marginLeft: 8 }}>
                {item.startDate} – {item.endDate || 'Present'}
              </span>
              <button
                type="button"
                onClick={() => deleteItemFromBlock(block.id, idx)}
                onMouseDown={(e) => e.preventDefault()}
                style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addItemToBlock(block.id, { id: generateId('edu'), institution: '', degree: '', field: '', startDate: '', endDate: '', description: '' })}
            onMouseDown={(e) => e.preventDefault()}
            style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}
          >
            + Add education
          </button>
        </div>
      );
    }

    case 'skills': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Skills';
      return (
        <div>
          <EditableText
            value={title}
            onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
            tag="h3"
            style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', margin: '0 0 12px', outline: 'none' }}
          />
          {items.map((item, idx) => (
            <div key={item.id || idx} style={{ marginBottom: 8, position: 'relative', display: 'flex', alignItems: 'center', gap: 8 }}>
              <EditableText
                value={item.name || ''}
                onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })}
                tag="div"
                style={{ fontSize: 12, color: '#333', flex: 1, outline: 'none' }}
              />
              <input
                type="range"
                min="0"
                max="5"
                value={item.level ?? 0}
                onChange={(e) => updateItemInBlock(block.id, idx, { ...item, level: parseInt(e.target.value, 10) })}
                style={{ width: 80 }}
              />
              <button
                type="button"
                onClick={() => deleteItemFromBlock(block.id, idx)}
                onMouseDown={(e) => e.preventDefault()}
                style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 0 }}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addItemToBlock(block.id, { id: generateId('skill'), name: '', level: 0 })}
            onMouseDown={(e) => e.preventDefault()}
            style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}
          >
            + Add skill
          </button>
        </div>
      );
    }

    case 'projects': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Projects';
      return (
        <div>
          <EditableText
            value={title}
            onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
            tag="h3"
            style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', margin: '0 0 12px', outline: 'none' }}
          />
          {items.map((item, idx) => (
            <div key={item.id || idx} style={{ marginBottom: 12, position: 'relative' }}>
              <EditableText
                value={item.name || ''}
                onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })}
                tag="div"
                style={{ fontSize: 13, fontWeight: '600', color: '#111', outline: 'none' }}
              />
              {item.url ? (
                <EditableText
                  value={item.url}
                  onChange={(v) => updateItemInBlock(block.id, idx, { ...item, url: v })}
                  tag="div"
                  style={{ fontSize: 11, color: '#6366F1', marginTop: 2, outline: 'none' }}
                />
              ) : null}
              <ul style={{ paddingLeft: 16, margin: '4px 0 0' }}>
                {(item.description ? [item.description] : []).map((desc: string, dIdx: number) => (
                  <li key={dIdx} style={{ fontSize: 12, color: '#333', lineHeight: 1.6, marginBottom: 2 }}>
                    <EditableText
                      value={desc}
                      onChange={(v) => {
                        const newDesc = [...(item.description ? [item.description] : [])];
                        newDesc[dIdx] = v;
                        updateItemInBlock(block.id, idx, { ...item, description: newDesc[0] });
                      }}
                      tag="span"
                      style={{ fontSize: 12, color: '#333', lineHeight: 1.6, outline: 'none' }}
                    />
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => deleteItemFromBlock(block.id, idx)}
                onMouseDown={(e) => e.preventDefault()}
                style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addItemToBlock(block.id, { id: generateId('proj'), name: '', description: '', technologies: [], url: '' })}
            onMouseDown={(e) => e.preventDefault()}
            style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}
          >
            + Add project
          </button>
        </div>
      );
    }

    case 'certifications': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Certifications';
      return (
        <div>
          <EditableText
            value={title}
            onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
            tag="h3"
            style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', margin: '0 0 12px', outline: 'none' }}
          />
          {items.map((item, idx) => (
            <div key={item.id || idx} style={{ marginBottom: 8, position: 'relative', fontSize: 12, color: '#333' }}>
              <div>
                <EditableText
                  value={item.name || ''}
                  onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })}
                  tag="span"
                  style={{ fontSize: 12, color: '#333', outline: 'none' }}
                />
                <span style={{ color: '#888' }}>
                  {' — '}
                  <EditableText
                    value={item.issuer || ''}
                    onChange={(v) => updateItemInBlock(block.id, idx, { ...item, issuer: v })}
                    tag="span"
                    style={{ fontSize: 12, color: '#888', outline: 'none' }}
                  />
                  {item.date ? ` (${item.date})` : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={() => deleteItemFromBlock(block.id, idx)}
                onMouseDown={(e) => e.preventDefault()}
                style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addItemToBlock(block.id, { id: generateId('cert'), name: '', issuer: '', date: '', url: '' })}
            onMouseDown={(e) => e.preventDefault()}
            style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}
          >
            + Add certification
          </button>
        </div>
      );
    }

    case 'languages': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Languages';
      return (
        <div>
          <EditableText
            value={title}
            onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
            tag="h3"
            style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', margin: '0 0 12px', outline: 'none' }}
          />
          {items.map((item, idx) => (
            <div key={item.id || idx} style={{ marginBottom: 6, position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <EditableText
                value={item.name || ''}
                onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })}
                tag="span"
                style={{ fontSize: 12, color: '#333', outline: 'none' }}
              />
              <EditableText
                value={item.proficiency || ''}
                onChange={(v) => updateItemInBlock(block.id, idx, { ...item, proficiency: v })}
                tag="span"
                style={{ fontSize: 11, color: '#888', outline: 'none' }}
              />
              <button
                type="button"
                onClick={() => deleteItemFromBlock(block.id, idx)}
                onMouseDown={(e) => e.preventDefault()}
                style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 0, marginLeft: 8 }}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addItemToBlock(block.id, { id: generateId('lang'), name: '', proficiency: '' })}
            onMouseDown={(e) => e.preventDefault()}
            style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}
          >
            + Add language
          </button>
        </div>
      );
    }

    case 'custom-section': {
      const items = Array.isArray(block.content) ? (block.content as any[]) : [];
      const title = (block as any).title || 'Custom Section';
      return (
        <div>
          <EditableText
            value={title}
            onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
            tag="h3"
            style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', margin: '0 0 12px', outline: 'none' }}
          />
          {items.map((item, idx) => (
            <div key={item.id || idx} style={{ marginBottom: 8, position: 'relative' }}>
              <EditableText
                value={item.content || ''}
                onChange={(v) => updateItemInBlock(block.id, idx, { ...item, content: v })}
                tag="p"
                multiline
                style={{ fontSize: 12, color: '#333', lineHeight: 1.6, outline: 'none' }}
              />
              <button
                type="button"
                onClick={() => deleteItemFromBlock(block.id, idx)}
                onMouseDown={(e) => e.preventDefault()}
                style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addItemToBlock(block.id, { id: generateId('item'), content: '' })}
            onMouseDown={(e) => e.preventDefault()}
            style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}
          >
            + Add item
          </button>
         </div>
       );
     }

     case 'personal-info': {
       const info = (block.content as any) || {};
       const title = (block as any).title || 'Personal Information';
       const variant = (block.style as any)?.variant;
       if (variant === 'compact') {
         return (
           <div>
             <EditableText
               value={info.fullName || ''}
               onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, fullName: v } })}
               tag="div"
               style={{ fontSize: 18, fontWeight: '700', color: '#1a1a1a', margin: 0, outline: 'none' }}
             />
             <EditableText
               value={info.jobTitle || ''}
               onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, jobTitle: v } })}
               tag="div"
               style={{ fontSize: 12, color: '#666', marginTop: '4px', outline: 'none' }}
             />
             <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px', fontSize: '11px', color: '#888' }}>
               {info.email ? <EditableText value={info.email} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, email: v } })} tag="span" style={{ fontSize: '11px', color: '#888', outline: 'none' }} /> : null}
               {info.phone ? <EditableText value={info.phone} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, phone: v } })} tag="span" style={{ fontSize: '11px', color: '#888', outline: 'none' }} /> : null}
               {info.location ? <EditableText value={info.location} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, location: v } })} tag="span" style={{ fontSize: '11px', color: '#888', outline: 'none' }} /> : null}
             </div>
           </div>
         );
       }
       return (
         <div>
           <EditableText
             value={title}
             onChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}
             tag="h2"
             style={{ fontSize: 18, fontWeight: '700', color: '#1a1a1a', margin: '0 0 12px', outline: 'none' }}
           />
           {Object.entries(info).map(([key, value]: [string, any]) => (
             <div key={key} style={{ marginBottom: 8 }}>
               <EditableText
                 value={value || ''}
                 onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, [key]: v } })}
                 tag="div"
                 style={{ fontSize: 12, color: '#333', outline: 'none' }}
               />
             </div>
           ))}
         </div>
       );
     }

      case 'table': {
        const tableData = (block.content as any) || {};
        const rows = Array.isArray(tableData.rows) ? tableData.rows : [];
        const showBorders = tableData.showBorders !== false;
        const borderWidth = tableData.borderWidth || 1;
        const borderColor = tableData.borderColor || '#000000';
        const cellPadding = tableData.cellPadding || 'medium';
        const paddingMap = { small: 4, medium: 8, large: 12 };
        const padding = paddingMap[cellPadding as keyof typeof paddingMap] || 8;

        const addRow = () => {
          const newRow = {
            id: generateId('row'),
            cells: rows[0]?.cells.map(() => ({ id: generateId('cell'), content: '' })) || Array.from({ length: 3 }, () => ({ id: generateId('cell'), content: '' })),
          };
          updateBlock(block.id, { content: { ...tableData, rows: [...rows, newRow] } });
        };

        const deleteRow = (rowIndex: number) => {
          if (rows.length <= 1) return;
          const newRows = rows.filter((_: any, idx: number) => idx !== rowIndex);
          updateBlock(block.id, { content: { ...tableData, rows: newRows } });
        };

        const addColumn = () => {
          const newRows = rows.map((row: any) => ({
            ...row,
            cells: [...row.cells, { id: generateId('cell'), content: '' }],
          }));
          updateBlock(block.id, { content: { ...tableData, rows: newRows } });
        };

        const deleteColumn = (colIndex: number) => {
          if (rows[0]?.cells.length <= 1) return;
          const newRows = rows.map((row: any) => ({
            ...row,
            cells: row.cells.filter((_: any, idx: number) => idx !== colIndex),
          }));
          updateBlock(block.id, { content: { ...tableData, rows: newRows } });
        };

        const updateCell = (rowIndex: number, colIndex: number, content: string) => {
          const newRows = [...rows];
          newRows[rowIndex] = {
            ...newRows[rowIndex],
            cells: newRows[rowIndex].cells.map((cell: any, idx: number) => (idx === colIndex ? { ...cell, content } : cell)),
          };
          updateBlock(block.id, { content: { ...tableData, rows: newRows } });
        };

        const borderStyle = showBorders ? `${borderWidth}px solid ${borderColor}` : 'none';

        return (
          <div style={{ margin: '0 0 8px' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addRow} style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}>+ Row</button>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => deleteRow(rows.length - 1)} style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}>- Row</button>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addColumn} style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}>+ Column</button>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => deleteColumn(rows[0]?.cells.length - 1 || 0)} style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}>- Column</button>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => updateBlock(block.id, { content: { ...tableData, showBorders: !showBorders } })} style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}>
                {showBorders ? 'Hide Borders' : 'Show Borders'}
              </button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: borderStyle }}>
              <tbody>
                {rows.map((row: any, rowIndex: number) => (
                  <tr key={row.id || rowIndex}>
                    {row.cells.map((cell: any, colIndex: number) => (
                      <td
                        key={cell.id || colIndex}
                        style={{
                          border: borderStyle,
                          padding: `${padding}px`,
                          fontSize: 12,
                          color: '#333',
                          minWidth: 80,
                          outline: 'none',
                        }}
                      >
                        <EditableText
                          value={cell.content || ''}
                          onChange={(v) => updateCell(rowIndex, colIndex, v)}
                          tag="div"
                          style={{ fontSize: 12, color: '#333', outline: 'none', minHeight: 20 }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
       return <div style={{ fontSize: 12, color: '#999', padding: 8 }}>Unsupported block type: {(block as any).type}</div>;
   }
 };

export const getBlockLabel = (type: string): string => {
  const labels: Record<string, string> = {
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
  return labels[type] || type;
};
