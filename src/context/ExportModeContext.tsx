import React, { createContext, useContext } from 'react';

interface ExportModeContextValue {
  isExportMode: boolean;
}

const ExportModeContext = createContext<ExportModeContextValue>({ isExportMode: false });

interface ExportModeProviderProps {
  value: boolean;
  children: React.ReactNode;
}

export function ExportModeProvider({ value, children }: ExportModeProviderProps) {
  return <ExportModeContext.Provider value={{ isExportMode: value }}>{children}</ExportModeContext.Provider>;
}

export function useExportMode(): boolean {
  return useContext(ExportModeContext).isExportMode;
}
