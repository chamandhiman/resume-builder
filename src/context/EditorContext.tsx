import React, { createContext, useContext, useState, useCallback, useEffect, useRef, useMemo } from 'react';

export interface EditorSelectedNode {
  nodeId: string;
  nodeType: string;
  parentBlockId: string;
}

interface EditorContextValue {
  selectedNode: EditorSelectedNode | null;
  selectNode: (nodeId: string, nodeType: string, parentBlockId: string) => void;
  clearSelection: () => void;
  toolbarRect: { top: number; left: number } | null;
  setToolbarRect: (rect: { top: number; left: number } | null) => void;
}

const EditorContext = createContext<EditorContextValue | null>(null);

export const EditorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedNode, setSelectedNode] = useState<EditorSelectedNode | null>(null);
  const [toolbarRect, setToolbarRect] = useState<{ top: number; left: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectNode = useCallback((nodeId: string, nodeType: string, parentBlockId: string) => {
    setSelectedNode({ nodeId, nodeType, parentBlockId });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedNode(null);
    setToolbarRect(null);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!target) return;
      if (containerRef.current && containerRef.current.contains(target)) return;
      if (target && (target as HTMLElement).closest('.editor-only')) return;
      clearSelection();
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [clearSelection]);

  useEffect(() => {
    const prev = document.querySelector('[data-selected-node="true"]') as HTMLElement | null;
    if (prev) prev.removeAttribute('data-selected-node');

    if (selectedNode) {
      const el = document.querySelector(`[data-node-id="${selectedNode.nodeId}"]`) as HTMLElement | null;
      if (el) el.setAttribute('data-selected-node', 'true');
    }
  }, [selectedNode]);

  const value = useMemo(() => ({
    selectedNode,
    selectNode,
    clearSelection,
    toolbarRect,
    setToolbarRect,
  }), [selectedNode, selectNode, clearSelection, toolbarRect, setToolbarRect]);

  return (
    <EditorContext.Provider value={value}>
      <div ref={containerRef} style={{ position: 'relative' }}>
        {children}
      </div>
    </EditorContext.Provider>
  );
};

const emptyEditorContext = {
  selectedNode: null,
  selectNode: () => {},
  clearSelection: () => {},
  toolbarRect: null,
  setToolbarRect: () => {},
};

export function useEditor() {
  return useContext(EditorContext) ?? emptyEditorContext;
}
