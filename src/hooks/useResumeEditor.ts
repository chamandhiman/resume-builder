import { useState, useCallback, useRef } from 'react';
import { ResumeData } from '../types';
import { resumeStorage } from '../services/resumeStorage';

const MAX_HISTORY = 50;

export function useResumeEditor(initialData: ResumeData) {
  const [history, setHistory] = useState<ResumeData[]>([initialData]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentData = history[historyIndex];

  const updateData = useCallback((updater: (prev: ResumeData) => ResumeData) => {
    setHistory((prev) => {
      const current = prev[historyIndex];
      const updated = updater(current);
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(updated);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();
      return newHistory;
    });
    setHistoryIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1));
    setIsDirty(true);

    // Debounced auto-save
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      setHistory((h) => {
        const idx = Math.min(historyIndex + 1, h.length - 1);
        resumeStorage.save(h[idx]);
        return h;
      });
      setIsDirty(false);
    }, 1500);
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) setHistoryIndex((i) => i - 1);
  }, [historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) setHistoryIndex((i) => i + 1);
  }, [historyIndex, history.length]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return { data: currentData, updateData, undo, redo, canUndo, canRedo, isDirty };
}
