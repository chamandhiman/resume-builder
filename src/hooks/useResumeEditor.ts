import { useState, useCallback, useRef, useEffect } from 'react';
import { ResumeData } from '../types';

const MAX_HISTORY = 50;

interface EditorState {
  history: ResumeData[];
  historyIndex: number;
}

export function useResumeEditor(initialData: ResumeData) {
  const [editorState, setEditorState] = useState<EditorState>({ history: [initialData], historyIndex: 0 });
  const initialRef = useRef(initialData);

  useEffect(() => {
    initialRef.current = initialData;
    setEditorState({ history: [initialData], historyIndex: 0 });
  }, [initialData.id, initialData.updatedAt]);

  const currentData = editorState.history[editorState.historyIndex] ?? initialRef.current;

  const updateData = useCallback((updater: (prev: ResumeData) => ResumeData) => {
    setEditorState((prev) => {
      const current = prev.history[prev.historyIndex] ?? initialRef.current;
      const updated = updater(current);
      const newHistory = prev.history.slice(0, prev.historyIndex + 1);
      newHistory.push(updated);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();
      const newIndex = Math.min(newHistory.length - 1, MAX_HISTORY - 1);
      return { history: newHistory, historyIndex: newIndex };
    });
  }, []);

  const undo = useCallback(() => {
    setEditorState((prev) => {
      if (prev.historyIndex > 0) {
        return { ...prev, historyIndex: prev.historyIndex - 1 };
      }
      return prev;
    });
  }, []);

  const redo = useCallback(() => {
    setEditorState((prev) => {
      if (prev.historyIndex < prev.history.length - 1) {
        return { ...prev, historyIndex: prev.historyIndex + 1 };
      }
      return prev;
    });
  }, []);

  const canUndo = editorState.historyIndex > 0;
  const canRedo = editorState.historyIndex < editorState.history.length - 1;

  const replaceData = useCallback((newData: ResumeData) => {
    setEditorState((prev) => {
      const newHistory = prev.history.slice(0, prev.historyIndex + 1);
      newHistory.push(newData);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();
      const newIndex = Math.min(newHistory.length - 1, MAX_HISTORY - 1);
      return { history: newHistory, historyIndex: newIndex };
    });
  }, []);

  return { data: currentData, updateData, replaceData, undo, redo, canUndo, canRedo };
}