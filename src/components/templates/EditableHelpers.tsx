// Shared editable helpers for all templates
import React from 'react';

interface EditableProps {
  value: string;
  onChange: (val: string) => void;
  className?: string;
  style?: React.CSSProperties;
  tag?: keyof JSX.IntrinsicElements;
  placeholder?: string;
  multiline?: boolean;
}

export const Editable: React.FC<EditableProps> = ({
  value,
  onChange,
  className,
  style,
  tag: Tag = 'span',
  placeholder = 'Click to edit...',
}) => {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      className={className}
      style={{ minWidth: '20px', ...style }}
      data-placeholder={placeholder}
      onBlur={(e) => {
        const text = (e.target as HTMLElement).innerText.trim();
        if (text !== value) onChange(text);
      }}
      dangerouslySetInnerHTML={{ __html: value }}
    />
  );
};

export function makeEditable(
  value: string,
  onChange: (val: string) => void,
  extraStyle?: React.CSSProperties
): React.HTMLAttributes<HTMLElement> {
  return {
    contentEditable: true,
    suppressContentEditableWarning: true,
    style: { minWidth: '20px', outline: 'none', ...extraStyle },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      const text = (e.target as HTMLElement).innerText.trim();
      if (text !== value) onChange(text);
    },
    dangerouslySetInnerHTML: { __html: value },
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
