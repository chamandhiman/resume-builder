import { useCallback, useRef } from 'react';

type SaveFn = () => void;

const activeEditables = new Map<Element, SaveFn>();
let lastActiveBlockId: string | null = null;

export function useActiveEditable(save: SaveFn) {
  const elementRef = useRef<Element | null>(null);

  const register = useCallback((el: Element) => {
    elementRef.current = el;
    activeEditables.set(el, save);
    let node: Node | null = el;
    while (node && node !== document.body) {
      if (node.nodeType === 1 && (node as HTMLElement).hasAttribute('data-block-id')) {
        lastActiveBlockId = (node as HTMLElement).getAttribute('data-block-id');
        break;
      }
      const parent: Node | null = node.parentNode || null;
      node = parent;
    }
  }, [save]);

  const unregister = useCallback((el: Element) => {
    activeEditables.delete(el);
    if (elementRef.current === el) {
      elementRef.current = null;
    }
  }, []);

  const triggerSave = useCallback((el?: Element) => {
    const target = el || elementRef.current;
    if (!target) return;
    let walk: Element | null = target;
    while (walk && walk !== document.body) {
      if (activeEditables.has(walk)) {
        activeEditables.get(walk)!();
        return;
      }
      walk = walk.parentElement;
    }
    if (elementRef.current && activeEditables.has(elementRef.current)) {
      activeEditables.get(elementRef.current)!();
    }
  }, []);

  const triggerSaveAll = useCallback(() => {
    activeEditables.forEach((fn) => fn());
  }, []);

  return { register, unregister, triggerSave, triggerSaveAll };
}

export function getActiveEditableElement(): Element | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  let node = sel.getRangeAt(0).commonAncestorContainer;
  while (node && node !== document.body) {
    if (node.nodeType === 1 && (node as HTMLElement).isContentEditable) {
      return node as Element;
    }
    const parent = node.parentNode;
    node = parent || node;
  }
  return null;
}

export function getLastActiveBlockId(): string | null {
  return lastActiveBlockId;
}
