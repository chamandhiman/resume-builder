import { useState, useCallback, useRef } from 'react';
import { ResumeData } from '../types';

const MAX_HISTORY = 50;

export function useResumeEditor(initialData: ResumeData) {
  const [history, setHistory] = useState<ResumeData[]>([initialData]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentData = history[historyIndex] ?? initialData;

  const updateData = useCallback((updater: (prev: ResumeData) => ResumeData) => {
    setHistory((prev) => {
      const current = prev[historyIndex] ?? initialData;
      const updated = updater(current);
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(updated);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();
      return newHistory;
    });
    setHistoryIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1));
  }, [historyIndex, initialData]);

  const undo = useCallback(() => {
    if (historyIndex > 0) setHistoryIndex((i) => i - 1);
  }, [historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) setHistoryIndex((i) => i + 1);
  }, [historyIndex, history.length]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const replaceData = useCallback((newData: ResumeData) => {
    setHistory((prev) => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(newData);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();
      return newHistory;
    });
    setHistoryIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1));
  }, [historyIndex]);

  return { data: currentData, updateData, replaceData, undo, redo, canUndo, canRedo };
}
