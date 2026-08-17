import { useContext } from 'react';
import { ResumeContext } from '../context/ResumeContext';
import { ResumeProvider } from '../context/ResumeProvider';

export function useResume() {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error('useResume must be used within ResumeProvider');
  return ctx;
}

export { ResumeProvider };
