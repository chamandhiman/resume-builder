import React from 'react';
import EditableText from '../common/EditableText';
import { useResume } from '../../hooks/useResume';
import { ResumeBlock } from '../../types';

interface Props {
  blocks: ResumeBlock[];
}

const BLOCK_LABEL: Record<string, string> = {
  'heading': 'Heading',
  'paragraph': 'Paragraph',
  'bullet-list': 'Bullet List',
  'numbered-list': 'Numbered List',
  'divider': 'Divider',
  'spacer': 'Spacer',
};

const CustomBlockSection: React.FC<Props> = ({ blocks }) => {
  const { addBlockAfter, updateBlock, deleteBlock, duplicateBlock } = useResume();

  if (!blocks.length) return null;

  const renderBlock = (block: ResumeBlock) => {
    const baseStyle: React.CSSProperties = {
      outline: 'none',
      minWidth: '20px',
      cursor: 'text',
    };

    switch (block.type) {
      case 'heading':
        return (
          <EditableText
            value={block.content as string}
            onChange={(v) => updateBlock(block.id, { content: v })}
            tag="h3"
            style={{ fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginTop: 18, marginBottom: 6, ...baseStyle, ...block.style }}
          />
        );
      case 'paragraph':
        return (
          <EditableText
            value={block.content as string}
            onChange={(v) => updateBlock(block.id, { content: v })}
            tag="p"
            multiline
            style={{ fontSize: 12, color: '#333', lineHeight: 1.6, ...baseStyle, ...block.style }}
          />
        );
      case 'bullet-list':
        return (
          <ul style={{ paddingLeft: 18, margin: '4px 0' }}>
            <li style={{ fontSize: 12, color: '#333', lineHeight: 1.6 }}>
              <EditableText
                value={block.content as string}
                onChange={(v) => updateBlock(block.id, { content: v })}
                tag="span"
                style={{ fontSize: 12, color: '#333', lineHeight: 1.6, ...baseStyle, ...block.style }}
              />
            </li>
          </ul>
        );
      case 'numbered-list':
        return (
          <ol style={{ paddingLeft: 18, margin: '4px 0' }}>
            <li style={{ fontSize: 12, color: '#333', lineHeight: 1.6 }}>
              <EditableText
                value={block.content as string}
                onChange={(v) => updateBlock(block.id, { content: v })}
                tag="span"
                style={{ fontSize: 12, color: '#333', lineHeight: 1.6, ...baseStyle, ...block.style }}
              />
            </li>
          </ol>
        );
      case 'divider':
        return (
          <hr
            contentEditable
            suppressContentEditableWarning
            style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '10px 0', cursor: 'text' }}
            onBlur={(e) => {
              const text = (e.target as HTMLElement).innerText.trim();
              if (text !== block.content) updateBlock(block.id, { content: text });
            }}
          />
        );
      case 'spacer':
        return (
          <div
            contentEditable
            suppressContentEditableWarning
            style={{ height: 16, ...block.style, cursor: 'text' }}
            onBlur={(e) => {
              const text = (e.target as HTMLElement).innerText.trim();
              if (text !== block.content) updateBlock(block.id, { content: text });
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, borderTop: '1px dashed #ddd', paddingTop: 12 }}>
        <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#888' }}>Custom Sections</span>
        <button
          onClick={() => addBlockAfter(blocks[blocks.length - 1]?.id || 'start', {
            id: `blk-${Date.now()}`,
            type: 'heading',
            content: 'New Section',
            style: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginTop: 18, marginBottom: 6 },
          })}
          style={{ background: 'transparent', border: '1px dashed #ccc', color: '#888', cursor: 'pointer', fontSize: 11, padding: '2px 8px', borderRadius: 4 }}
        >
          + Heading
        </button>
        <button
          onClick={() => addBlockAfter(blocks[blocks.length - 1]?.id || 'start', {
            id: `blk-${Date.now()}`,
            type: 'paragraph',
            content: 'Add your text here.',
            style: { fontSize: 12, color: '#333', lineHeight: 1.6 },
          })}
          style={{ background: 'transparent', border: '1px dashed #ccc', color: '#888', cursor: 'pointer', fontSize: 11, padding: '2px 8px', borderRadius: 4 }}
        >
          + Paragraph
        </button>
        <button
          onClick={() => addBlockAfter(blocks[blocks.length - 1]?.id || 'start', {
            id: `blk-${Date.now()}`,
            type: 'bullet-list',
            content: 'Bullet point',
            style: { fontSize: 12, color: '#333', lineHeight: 1.6 },
          })}
          style={{ background: 'transparent', border: '1px dashed #ccc', color: '#888', cursor: 'pointer', fontSize: 11, padding: '2px 8px', borderRadius: 4 }}
        >
          + Bullet
        </button>
      </div>

      {blocks.map((block) => (
        <div key={block.id} style={{ position: 'relative', marginBottom: 4 }}>
          <div style={{ position: 'absolute', right: 0, top: 0, display: 'flex', gap: 4, opacity: 0, transition: 'opacity 150ms' }} className="block-actions">
            <button
              onClick={() => duplicateBlock(block.id)}
              title="Duplicate"
              style={{ background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: 12, lineHeight: 1 }}
            >
              ⎘
            </button>
            {block.type !== 'divider' && block.type !== 'spacer' && (
              <button
                onClick={() => {
                  const newBlock = block.type === 'bullet-list' || block.type === 'numbered-list'
                    ? { id: `blk-${Date.now()}`, type: 'bullet-list' as any, content: ['First bullet item', 'Second bullet item', 'Third bullet item'], style: { fontSize: 12, color: '#333', lineHeight: 1.6 } }
                    : { id: `blk-${Date.now()}`, type: 'paragraph' as any, content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Add your content here.', style: { fontSize: 12, color: '#333', lineHeight: 1.6 } };
                  addBlockAfter(block.id, newBlock);
                }}
                title="Add below"
                style={{ background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: 12, lineHeight: 1 }}
              >
                +
              </button>
            )}
            <button
              onClick={() => deleteBlock(block.id)}
              title="Delete"
              style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 14, lineHeight: 1 }}
            >
              ×
            </button>
          </div>
          <div
            onMouseEnter={(e) => {
              const actions = (e.currentTarget.querySelector('.block-actions') as HTMLElement | null);
              if (actions) actions.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              const actions = (e.currentTarget.querySelector('.block-actions') as HTMLElement | null);
              if (actions) actions.style.opacity = '0';
            }}
          >
            {renderBlock(block)}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CustomBlockSection;
