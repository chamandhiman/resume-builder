import React, { useRef, useLayoutEffect, useCallback } from 'react';
import { useActiveEditable } from '../../hooks/useActiveEditable';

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
  const isFocused = useRef(false);

  const save = useCallback(() => {
    if (!ref.current) return;
    const html = ref.current.innerHTML.trim();
    if (html !== value) onChange(html);
  }, [onChange, value]);

  const { register, unregister } = useActiveEditable(save);

  useLayoutEffect(() => {
    if (!ref.current) return;
    if (isFocused.current) return;
    if (ref.current.innerHTML !== value) {
      ref.current.innerHTML = value;
    }
  }, [value]);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLElement>) => {
    isFocused.current = false;
    unregister();
    const html = e.currentTarget.innerHTML.trim();
    if (html !== value) onChange(html);
  }, [onChange, unregister, value]);

  const handleFocus = useCallback(() => {
    isFocused.current = true;
    register();
  }, [register]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      if (ref.current) ref.current.innerHTML = value;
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
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
    />
  );
};

export default EditableText;
