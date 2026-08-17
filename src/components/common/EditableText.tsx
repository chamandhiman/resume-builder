import React, { useRef, useEffect, useCallback } from 'react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  tag?: keyof JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  multiline?: boolean;
  onKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;
}

const EditableText: React.FC<Props> = ({
  value,
  onChange,
  tag = 'span',
  className,
  style,
  placeholder = 'Click to edit...',
  multiline = false,
  onKeyDown,
}) => {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (ref.current.innerText !== value) {
      ref.current.innerText = value;
    }
  }, [value]);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLElement>) => {
    const text = e.currentTarget.innerText.trim();
    if (text !== value) onChange(text);
  }, [onChange, value]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      if (ref.current) ref.current.innerText = value;
      e.currentTarget.blur();
    }
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      e.currentTarget.blur();
    }
    onKeyDown?.(e);
  }, [multiline, onKeyDown, value]);

  const Tag = tag as any;

  return (
    <Tag
      ref={ref as any}
      contentEditable
      suppressContentEditableWarning
      className={className}
      style={{ minWidth: '20px', ...style }}
      data-placeholder={placeholder}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      dangerouslySetInnerHTML={{ __html: value }}
    />
  );
};

export default EditableText;
