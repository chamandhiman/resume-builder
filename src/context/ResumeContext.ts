import { createContext } from 'react';
import { ResumeData, PersonalInfo, Experience, Education, Skill, Project, Certification, Language } from '../types';

export interface ResumeContextValue {
  resume: ResumeData;
  saveStatus: 'saved' | 'saving';
  replaceResume: (data: ResumeData) => void;
  updatePersonalInfo: (patch: Partial<PersonalInfo>) => void;
  updateSummary: (summary: string) => void;
  addExperience: () => void;
  updateExperience: (id: string, patch: Partial<Experience>) => void;
  deleteExperience: (id: string) => void;
  addEducation: () => void;
  updateEducation: (id: string, patch: Partial<Education>) => void;
  deleteEducation: (id: string) => void;
  addSkill: () => void;
  updateSkill: (id: string, patch: Partial<Skill>) => void;
  deleteSkill: (id: string) => void;
  addProject: () => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  addCertification: () => void;
  updateCertification: (id: string, patch: Partial<Certification>) => void;
  deleteCertification: (id: string) => void;
  addLanguage: () => void;
  updateLanguage: (id: string, patch: Partial<Language>) => void;
  deleteLanguage: (id: string) => void;
  setTemplateId: (id: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const ResumeContext = createContext<ResumeContextValue | null>(null);
