import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

export interface SelectedNode {
  nodeId: string;
  nodeType: string;
  parentBlockId: string;
}

interface SelectionContextValue {
  selectedNode: SelectedNode | null;
  selectNode: (nodeId: string, nodeType: string, parentBlockId: string) => void;
  clearSelection: () => void;
}

const SelectionContext = createContext<SelectionContextValue | null>(null);

export const SelectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectNode = useCallback((nodeId: string, nodeType: string, parentBlockId: string) => {
    setSelectedNode({ nodeId, nodeType, parentBlockId });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedNode(null);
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

  return (
    <SelectionContext.Provider value={{ selectedNode, selectNode, clearSelection }}>
      <div ref={containerRef} style={{ position: 'relative' }}>
        {children}
      </div>
    </SelectionContext.Provider>
  );
};

const emptySelection = {
  selectedNode: null,
  selectNode: () => {},
  clearSelection: () => {},
};

export function useSelection() {
  return useContext(SelectionContext) ?? emptySelection;
}
