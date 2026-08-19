import { useCallback } from 'react';

type SaveFn = () => void;
let currentSave: SaveFn | null = null;

export function useActiveEditable(save: SaveFn) {
  const register = useCallback(() => {
    currentSave = save;
  }, [save]);

  const unregister = useCallback(() => {
    currentSave = null;
  }, []);

  const triggerSave = useCallback(() => {
    currentSave?.();
  }, []);

  return { register, unregister, triggerSave };
}
