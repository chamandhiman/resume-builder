import React from 'react';
import { ResumeContext, ResumeContextValue } from './ResumeContext';
import { ResumeData, ResumeSection } from '../types';

interface Props {
  children: React.ReactNode;
  data: ResumeData;
}

const noop = () => {};
const noopAny = (_: any) => {};

const mockContextValue: Omit<ResumeContextValue, 'resume'> = {
  saveStatus: 'saved',
  replaceResume: noopAny,
  updatePersonalInfo: noopAny,
  updateSummary: noopAny,
  addExperience: noop,
  updateExperience: noopAny,
  deleteExperience: noopAny,
  addEducation: noop,
  updateEducation: noopAny,
  deleteEducation: noopAny,
  addSkill: noop,
  updateSkill: noopAny,
  deleteSkill: noopAny,
  addProject: noop,
  updateProject: noopAny,
  deleteProject: noopAny,
  addCertification: noop,
  updateCertification: noopAny,
  deleteCertification: noopAny,
  addLanguage: noop,
  updateLanguage: noopAny,
  deleteLanguage: noopAny,
  addCustomSection: noopAny,
  updateCustomSection: noopAny,
  deleteCustomSection: noopAny,
  addCustomSectionItem: noopAny,
  updateCustomSectionItem: noopAny,
  deleteCustomSectionItem: noopAny,
  setTemplateId: noopAny,
  undo: noop,
  redo: noop,
  canUndo: false,
  canRedo: false,
  blocks: [],
  addBlockAfter: noopAny,
  updateBlock: noopAny,
  updateBlockContent: noopAny,
  updateBlockStyle: noopAny,
  deleteBlock: noopAny,
  duplicateBlock: noopAny,
  addItemToBlock: noopAny,
  updateItemInBlock: noopAny,
  deleteItemFromBlock: noopAny,
  duplicateItemInBlock: noopAny,
  reorderBlockItems: noopAny,
  reorderBlocks: noop,
  createNewBlankResume: noop,
  sections: [],
  updateSection: noopAny,
  deleteSection: noopAny,
  reorderSections: noop,
  toastMessage: null,
  showToast: noopAny,
};

export const ResumePreviewProvider: React.FC<Props> = ({ children, data }) => {
  const value: ResumeContextValue = {
    ...mockContextValue,
    resume: data,
  };
  return (
    <div className="resume-preview-mode">
      <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>
    </div>
  );
};
