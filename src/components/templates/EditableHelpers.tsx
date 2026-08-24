import React from 'react';
import { normalizeRichText } from '../../utils/normalizeRichText';

interface EditableProps {
  value: string;
  onChange: (val: string) => void;
  className?: string;
  style?: React.CSSProperties;
  tag?: keyof JSX.IntrinsicElements;
  placeholder?: string;
  multiline?: boolean;
}

const sanitizeHtml = (html: string): string => {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  tmp.querySelectorAll('script').forEach((el) => el.remove());
  tmp.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      if (attr.name.startsWith('on') || attr.value.trim().toLowerCase().startsWith('javascript:')) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return tmp.innerHTML;
};

export const Editable: React.FC<EditableProps> = ({
  value,
  onChange,
  className,
  style,
  tag: Tag = 'span',
  placeholder = 'Click to edit...',
}) => {
  const sanitized = sanitizeHtml(normalizeRichText(value));
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      className={className}
      style={{ minWidth: '20px', outline: 'none', ...style }}
      data-placeholder={placeholder}
      onBlur={(e) => {
        const html = (e.target as HTMLElement).innerHTML;
        const clean = normalizeRichText(sanitizeHtml(html));
        if (clean !== value) onChange(clean);
      }}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
};

export function makeEditable(
  value: string,
  onChange: (val: string) => void,
  extraStyle?: React.CSSProperties
): React.HTMLAttributes<HTMLElement> {
  const sanitized = sanitizeHtml(normalizeRichText(value));
  return {
    contentEditable: true,
    suppressContentEditableWarning: true,
    style: { minWidth: '20px', outline: 'none', ...extraStyle },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      const html = (e.target as HTMLElement).innerHTML;
      const clean = normalizeRichText(sanitizeHtml(html));
      if (clean !== value) onChange(clean);
    },
    dangerouslySetInnerHTML: { __html: sanitized },
  } as React.HTMLAttributes<HTMLElement>;
}

export const SkillDots: React.FC<{ level: number; color?: string }> = ({ level, color = '#E8FF5A' }) => (
  <span style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <span
        key={i}
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: i <= level ? color : 'rgba(0,0,0,0.15)',
          display: 'inline-block',
        }}
      />
    ))}
  </span>
);
