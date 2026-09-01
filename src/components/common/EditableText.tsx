import React, { useRef, useLayoutEffect, useCallback, useMemo } from 'react';
import { useActiveEditable, getActiveEditableElement } from '../../hooks/useActiveEditable';
import { normalizeRichText } from '../../utils/normalizeRichText';
import { normalizeRichTextDOM } from '../../utils/applyTextStyle';

interface Props {
  value: string;
  onChange: (v: string) => void;
  tag?: keyof JSX.IntrinsicElements;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  multiline?: boolean;
  onKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;
  onEnter?: () => void;
  onBackspaceEmpty?: () => void;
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

const getTextFromHtml = (html: string): string => {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || '';
};

const getSelectionInfo = (el: HTMLElement | null): { start: number; end: number; textBefore: string; textAfter: string } => {
  if (!el) return { start: 0, end: 0, textBefore: '', textAfter: '' };
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) {
    return { start: 0, end: 0, textBefore: '', textAfter: '' };
  }
  const range = sel.getRangeAt(0);
  const preRange = range.cloneRange();
  preRange.selectNodeContents(el);
  preRange.setEnd(range.startContainer, range.startOffset);
  const textBefore = preRange.toString();
  const textAfter = range.toString();
  return {
    start: textBefore.length,
    end: textBefore.length + textAfter.length,
    textBefore,
    textAfter,
  };
};

const EditableText: React.FC<Props> = ({
  value,
  onChange,
  tag = 'span',
  className,
  style,
  placeholder = 'Click to edit...',
  multiline = false,
  onKeyDown,
  onEnter,
  onBackspaceEmpty,
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const isFocused = useRef(false);
  const valueRef = useRef(value);
  valueRef.current = value;

  const sanitized = useMemo(() => sanitizeHtml(normalizeRichText(value)), [value]);
  const expectedText = useMemo(() => getTextFromHtml(sanitized), [sanitized]);

  const save = useCallback(() => {
    if (!ref.current) return;
    normalizeRichTextDOM(ref.current);
    const html = ref.current.innerHTML;
    const clean = normalizeRichText(sanitizeHtml(html));
    if (clean !== valueRef.current) onChange(clean);
  }, [onChange]);

  const { register, unregister, triggerSave } = useActiveEditable(save);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const currentText = ref.current.innerText;
    if (currentText !== expectedText) {
      ref.current.innerHTML = sanitized;
    }
  }, [sanitized, expectedText]);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLElement>) => {
    isFocused.current = false;
    if (ref.current) unregister(ref.current);
    save();
  }, [unregister, save]);

  const handleFocus = useCallback(() => {
    isFocused.current = true;
    if (ref.current) register(ref.current);
  }, [register]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Escape') {
      if (ref.current) {
        normalizeRichTextDOM(ref.current);
        ref.current.innerHTML = sanitized;
      }
      e.currentTarget.blur();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      document.execCommand('bold', false);
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      document.execCommand('italic', false);
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      document.execCommand('underline', false);
      return;
    }

    if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      if (onEnter) {
        onEnter();
      } else {
        e.currentTarget.blur();
      }
      return;
    }

    if (e.key === 'Enter' && multiline && !e.shiftKey) {
      e.preventDefault();
      if (onEnter) {
        onEnter();
      }
      return;
    }

    if (e.key === 'Backspace') {
      const currentText = ref.current?.innerText || '';
      const sel = window.getSelection();
      const isAtStart = sel && sel.rangeCount > 0 && sel.getRangeAt(0).startOffset === 0 && ref.current?.contains(sel.getRangeAt(0).startContainer);
      if (currentText === '' || (isAtStart && currentText.length === 0)) {
        e.preventDefault();
        if (onBackspaceEmpty) {
          onBackspaceEmpty();
        }
        return;
      }
    }

    onKeyDown?.(e);
  }, [multiline, onKeyDown, onEnter, onBackspaceEmpty, sanitized]);

  const Tag = tag as any;

  return (
    <Tag
      ref={ref as any}
      contentEditable
      suppressContentEditableWarning
      className={className}
      style={{ minWidth: '20px', outline: 'none', ...style }}
      data-placeholder={placeholder}
      onBlur={handleBlur}
      onFocus={handleFocus}
      onKeyDown={handleKeyDown}
    />
  );
};

export default EditableText;
