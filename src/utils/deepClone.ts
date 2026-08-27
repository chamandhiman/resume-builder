/**
 * Deep clone utility for creating independent copies of resume data.
 * Ensures template sources are never mutated when users create resumes.
 */

import { ResumeData } from '../types';

/**
 * Creates a deep copy of resume data.
 * This is critical for template isolation: when a user chooses a template,
 * we create a completely independent copy so editing the user's resume
 * never affects the template source.
 */
export function deepCloneResume(resume: ResumeData): ResumeData {
  return JSON.parse(JSON.stringify(resume));
}

/**
 * Validates that a resume is a proper independent copy.
 * Development safeguard to detect accidental template mutation.
 */
export function areResumesCopies(original: ResumeData, copy: ResumeData): boolean {
  // They should have different IDs if properly copied
  if (original.id === copy.id) {
    return false;
  }
  
  // They should have different block IDs
  const originalBlockIds = new Set(original.blocks.map(b => b.id));
  const copyBlockIds = copy.blocks.map(b => b.id);
  const sameBlockIds = copyBlockIds.filter(id => originalBlockIds.has(id));
  
  if (sameBlockIds.length > 0) {
    return false;
  }
  
  return true;
}
