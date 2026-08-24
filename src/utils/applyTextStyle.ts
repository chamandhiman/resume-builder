import { getActiveEditableElement } from '../hooks/useActiveEditable';

const CSS_PROPERTIES = [
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontStyle',
  'textDecoration',
  'color',
  'textAlign',
  'lineHeight',
  'letterSpacing',
] as const;

function isStyleElement(el: HTMLElement | null): el is HTMLElement {
  return !!el && (el.tagName === 'SPAN' || el.tagName === 'DIV' || el.tagName === 'P') && !!el.style;
}

function normalizeStyleString(style: CSSStyleDeclaration | string): string {
  if (typeof style === 'string') return style;
  const parts: string[] = [];
  for (const prop of CSS_PROPERTIES) {
    const value = style.getPropertyValue(prop);
    if (value) parts.push(`${prop}:${value}`);
  }
  return parts.join(';');
}

function getElementStyleHash(el: HTMLElement): string {
  return normalizeStyleString(el.style);
}

function isEditableContainer(el: Element | null): boolean {
  if (!el) return false;
  return el.getAttribute('contenteditable') === 'true' || !!el.closest('[contenteditable="true"]');
}

function findFormattingContainer(root: Element, range: Range): HTMLElement | null {
  let node: Node | null = range.startContainer;
  while (node && node !== root) {
    if (isStyleElement(node as HTMLElement)) {
      const style = normalizeStyleString((node as HTMLElement).style);
      if (style) return node as HTMLElement;
    }
    node = node.parentNode;
  }
  return null;
}

function extractStyleFromNode(node: Node): Record<string, string> {
  const style: Record<string, string> = {};
  if (isStyleElement(node as HTMLElement)) {
    for (const prop of CSS_PROPERTIES) {
      const value = (node as HTMLElement).style.getPropertyValue(prop);
      if (value) style[prop] = value;
    }
  }
  return style;
}

function createStyledSpan(styles: Record<string, string>): HTMLSpanElement {
  const span = document.createElement('span');
  for (const [prop, value] of Object.entries(styles)) {
    span.style.setProperty(prop, value);
  }
  return span;
}

function mergeStyles(target: HTMLElement, source: Record<string, string>): void {
  for (const [prop, value] of Object.entries(source)) {
    target.style.setProperty(prop, value);
  }
}

function cloneStyles(source: HTMLElement): Record<string, string> {
  const styles: Record<string, string> = {};
  for (const prop of CSS_PROPERTIES) {
    const value = source.style.getPropertyValue(prop);
    if (value) styles[prop] = value;
  }
  return styles;
}

function isSameStyle(a: Record<string, string>, b: Record<string, string>): boolean {
  const keysA = Object.keys(a).sort();
  const keysB = Object.keys(b).sort();
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (a[key] !== b[key]) return false;
  }
  return true;
}

function normalizeElement(el: Element): void {
  const htmlEl = el as HTMLElement;
  if (!isStyleElement(htmlEl)) return;
  const style = cloneStyles(htmlEl);
  const children = Array.from(htmlEl.childNodes);
  
  for (const child of children) {
    if (child.nodeType === Node.ELEMENT_NODE) {
      normalizeElement(child as Element);
    }
  }
  
  const styledChildren = children.filter((c) => isStyleElement(c as HTMLElement) && Object.keys(style).length > 0);
  
  for (const child of styledChildren) {
    const childStyle = extractStyleFromNode(child);
    if (isSameStyle(style, childStyle)) {
      while (child.firstChild) {
        htmlEl.insertBefore(child.firstChild, child);
      }
      htmlEl.removeChild(child);
    }
  }
  
  if (htmlEl.childNodes.length === 1 && isStyleElement(htmlEl.firstChild as HTMLElement)) {
    const child = htmlEl.firstChild as HTMLElement;
    const childStyle = extractStyleFromNode(child);
    const merged = { ...style, ...childStyle };
    mergeStyles(htmlEl, merged);
    while (child.firstChild) {
      htmlEl.insertBefore(child.firstChild, child);
    }
    htmlEl.removeChild(child);
  }
}

function removeEmptySpans(el: Element): void {
  const spans = el.querySelectorAll('span');
  spans.forEach((span) => {
    if (!span.textContent?.trim() && span.childNodes.length === 0) {
      span.remove();
    }
  });
}

function mergeAdjacentSpans(el: Element): void {
  const spans = Array.from(el.querySelectorAll('span'));
  for (let i = 0; i < spans.length - 1; i++) {
    const current = spans[i] as HTMLElement;
    const next = spans[i + 1] as HTMLElement;
    if (!current.parentNode || !next.parentNode) continue;
    if (current.parentNode !== next.parentNode) continue;
    if (isSameStyle(cloneStyles(current), cloneStyles(next))) {
      while (next.firstChild) {
        current.appendChild(next.firstChild);
      }
      next.remove();
    }
  }
}

export function normalizeRichTextDOM(root: HTMLElement): void {
  if (!root) return;
  normalizeElement(root);
  mergeAdjacentSpans(root);
  removeEmptySpans(root);
}

export function applyTextStyle(property: string, value: string): void {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
  
  const range = sel.getRangeAt(0);
  const container = range.commonAncestorContainer instanceof Element 
    ? range.commonAncestorContainer 
    : (range.commonAncestorContainer.parentElement ?? null);
  
  if (!container || !isEditableContainer(container)) return;
  
  normalizeRichTextDOM(container as HTMLElement);
  
  const existingSpan = findFormattingContainer(container, range);
  
  if (existingSpan) {
    existingSpan.style.setProperty(property, value);
    return;
  }
  
  const newSpan = document.createElement('span');
  newSpan.style.setProperty(property, value);
  
  try {
    range.surroundContents(newSpan);
  } catch {
    const fragment = range.extractContents();
    newSpan.appendChild(fragment);
    range.insertNode(newSpan);
  }
  
  normalizeRichTextDOM(container as HTMLElement);
}

export function applyBlockStyle(property: string, value: string | number): void {
  const el = getActiveEditableElement();
  if (!el) return;
  const htmlEl = el as HTMLElement;
  
  if (property === 'textAlign') {
    htmlEl.style.textAlign = String(value);
  } else if (property === 'fontFamily') {
    htmlEl.style.fontFamily = String(value);
  } else if (property === 'fontSize') {
    htmlEl.style.fontSize = typeof value === 'number' ? `${value}px` : String(value);
  } else if (property === 'fontWeight') {
    htmlEl.style.fontWeight = String(value);
  } else if (property === 'fontStyle') {
    htmlEl.style.fontStyle = String(value);
  } else if (property === 'textDecoration') {
    htmlEl.style.textDecoration = String(value);
  } else if (property === 'color') {
    htmlEl.style.color = String(value);
  } else {
    htmlEl.style.setProperty(property, String(value));
  }
}

export function getComputedStyleValues(el: HTMLElement): Record<string, string> {
  const computed = window.getComputedStyle(el);
  const values: Record<string, string> = {};
  for (const prop of CSS_PROPERTIES) {
    const value = computed.getPropertyValue(prop);
    if (value) values[prop] = value;
  }
  return values;
}
