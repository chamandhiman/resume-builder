import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { ResumeData, PersonalInfo, Experience, Education, Skill, Project, Certification, Language, ResumeBlock, CustomSection, CustomSectionItem, ResumeSection, generateId } from '../types';
import { useResumeEditor } from '../hooks/useResumeEditor';
import { resumeStorage } from '../services/resumeStorage';
import { cloudResumeService } from '../services/cloudResumeService';
import { useAuth } from '../hooks/useAuth';
import { ResumeContext, ResumeContextValue } from './ResumeContext';
import { migrateResumeToBlocks, createEmptyBlocks, insertBlock, updateBlock as updateBlockData, deleteBlock as deleteBlockData, duplicateBlock as duplicateBlockData, ensureBlocks } from '../services/resumeBlocks';

interface Props {
  children: React.ReactNode;
}

const DEFAULT_SECTION_TITLES: Record<string, string> = {
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  languages: 'Languages',
};

function createDefaultSections(): ResumeSection[] {
  const types: ResumeSection['type'][] = ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'languages'];
  return types.map((type, index) => ({
    id: generateId('sec'),
    type,
    title: DEFAULT_SECTION_TITLES[type],
    visible: true,
    order: index,
  }));
}

function normalizeResumeData(data: ResumeData): ResumeData {
  const now = new Date().toISOString();
  const sections = data.sections && data.sections.length > 0
    ? data.sections
    : createDefaultSections();

  const sectionMap = new Map(sections.map(s => [s.type, s]));

  const ensureSection = (type: ResumeSection['type'], defaultTitle: string): ResumeSection => {
    const existing = sectionMap.get(type);
    if (existing) return existing;
    const newSection: ResumeSection = {
      id: generateId('sec'),
      type,
      title: defaultTitle,
      visible: true,
      order: sections.length,
    };
    sections.push(newSection);
    return newSection;
  };

  ensureSection('summary', 'Summary');
  ensureSection('experience', 'Experience');
  ensureSection('education', 'Education');
  ensureSection('skills', 'Skills');
  ensureSection('projects', 'Projects');
  ensureSection('certifications', 'Certifications');
  ensureSection('languages', 'Languages');

  return {
    ...data,
    sections: sections.sort((a, b) => a.order - b.order),
    personalInfo: {
      fullName: data.personalInfo?.fullName ?? '',
      jobTitle: data.personalInfo?.jobTitle ?? '',
      email: data.personalInfo?.email ?? '',
      phone: data.personalInfo?.phone ?? '',
      location: data.personalInfo?.location ?? '',
      linkedin: data.personalInfo?.linkedin ?? '',
      github: data.personalInfo?.github ?? '',
      website: data.personalInfo?.website ?? '',
      photo: data.personalInfo?.photo ?? '',
    },
    summary: data.summary ?? '',
    experience: Array.isArray(data.experience) ? data.experience : [],
    education: Array.isArray(data.education) ? data.education : [],
    skills: Array.isArray(data.skills) ? data.skills : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    certifications: Array.isArray(data.certifications) ? data.certifications : [],
    languages: Array.isArray(data.languages) ? data.languages : [],
    customSections: Array.isArray(data.customSections) ? data.customSections : [],
    blocks: ensureBlocks(data),
    createdAt: data.createdAt || now,
    updatedAt: data.updatedAt || now,
  };
}

function createBlankResumeData(overrides: Partial<ResumeData> = {}): ResumeData {
  const now = new Date().toISOString();
  const sections = createDefaultSections();
  return {
    id: overrides.id || generateId('resume'),
    templateId: overrides.templateId || 'neon-pro',
    personalInfo: {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      website: '',
      photo: '',
      ...overrides.personalInfo,
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    customSections: [],
    blocks: createEmptyBlocks(),
    sections,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export const ResumeProvider: React.FC<Props> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [initialData, setInitialData] = useState<ResumeData>(() => normalizeResumeData(resumeStorage.load()));
  const { data, updateData, replaceData, undo, redo, canUndo, canRedo } = useResumeEditor(initialData);

  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [cloudMigrating, setCloudMigrating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sections = data.sections && data.sections.length > 0 ? data.sections : createDefaultSections();
  const blocks = data.blocks && data.blocks.length > 0 ? data.blocks : createEmptyBlocks();

  useEffect(() => {
    let cancelled = false;
    setCloudMigrating(true);
    (async () => {
      if (!isAuthenticated || !user) {
        setCloudMigrating(false);
        return;
      }
      try {
        const local = resumeStorage.load();
        const cloud = await cloudResumeService.getCloudResume(user.uid, local.id);
        if (cancelled) return;

        if (cloud) {
          const localUpdated = new Date(local.updatedAt || 0).getTime();
          const cloudUpdated = new Date(cloud.updatedAt || 0).getTime();
          if (localUpdated > cloudUpdated) {
            await cloudResumeService.saveCloudResume(user.uid, local);
            setInitialData(normalizeResumeData(local));
          } else {
            setInitialData(normalizeResumeData(cloud));
          }
        } else {
          await cloudResumeService.saveCloudResume(user.uid, local);
          setInitialData(normalizeResumeData(local));
        }
      } catch {
        // keep local data on failure
      } finally {
        if (!cancelled) setCloudMigrating(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.uid]);

  useEffect(() => {
    setSaveStatus('saving');
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      resumeStorage.save(data);
      if (user) {
        cloudResumeService.saveCloudResume(user.uid, data).catch(() => {});
      }
      setSaveStatus('saved');
    }, 1000);
    return () => {
      if (saveTimeout.current) clearTimeout(saveTimeout.current);
    };
  }, [data, user]);

  const updatePersonalInfo = useCallback((patch: Partial<PersonalInfo>) => {
    updateData((prev) => {
      const safePrev = prev && prev.personalInfo ? prev : initialData;
      return {
        ...safePrev,
        personalInfo: { ...safePrev.personalInfo, ...patch },
        updatedAt: new Date().toISOString(),
      };
    });
  }, [updateData, initialData]);

  const updateSummary = useCallback((summary: string) => {
    updateData((prev) => ({
      ...prev,
      summary,
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addExperience = useCallback(() => {
    updateData((prev) => ({
      ...prev,
      experience: [...prev.experience, {
        id: generateId('exp'),
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        current: true,
        description: [''],
      }],
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateExperience = useCallback((id: string, patch: Partial<Experience>) => {
    updateData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => exp.id === id ? { ...exp, ...patch } : exp),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteExperience = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      experience: prev.experience.filter((exp) => exp.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addEducation = useCallback(() => {
    updateData((prev) => ({
      ...prev,
      education: [...prev.education, {
        id: generateId('edu'),
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        description: '',
      }],
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateEducation = useCallback((id: string, patch: Partial<Education>) => {
    updateData((prev) => ({
      ...prev,
      education: prev.education.map((edu) => edu.id === id ? { ...edu, ...patch } : edu),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteEducation = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addSkill = useCallback(() => {
    updateData((prev) => ({
      ...prev,
      skills: [...prev.skills, { id: generateId('skill'), name: '', level: 0 }],
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateSkill = useCallback((id: string, patch: Partial<Skill>) => {
    updateData((prev) => ({
      ...prev,
      skills: prev.skills.map((skill) => skill.id === id ? { ...skill, ...patch } : skill),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteSkill = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addProject = useCallback(() => {
    updateData((prev) => ({
      ...prev,
      projects: [...prev.projects, {
        id: generateId('proj'),
        name: '',
        description: [''],
        technologies: [],
        url: '',
      }],
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    updateData((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) => proj.id === id ? { ...proj, ...patch } : proj),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteProject = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      projects: prev.projects.filter((proj) => proj.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addCertification = useCallback(() => {
    updateData((prev) => ({
      ...prev,
      certifications: [...prev.certifications, {
        id: generateId('cert'),
        name: '',
        issuer: '',
        date: '',
        url: '',
      }],
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateCertification = useCallback((id: string, patch: Partial<Certification>) => {
    updateData((prev) => ({
      ...prev,
      certifications: prev.certifications.map((cert) => cert.id === id ? { ...cert, ...patch } : cert),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteCertification = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((cert) => cert.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addLanguage = useCallback(() => {
    updateData((prev) => ({
      ...prev,
      languages: [...prev.languages, { id: generateId('lang'), name: '', proficiency: '' }],
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateLanguage = useCallback((id: string, patch: Partial<Language>) => {
    updateData((prev) => ({
      ...prev,
      languages: prev.languages.map((lang) => lang.id === id ? { ...lang, ...patch } : lang),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteLanguage = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      languages: prev.languages.filter((lang) => lang.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addCustomSection = useCallback((title: string) => {
    updateData((prev) => ({
      ...prev,
      customSections: [...prev.customSections, {
        id: generateId('custom'),
        title: title || 'Custom Section',
        items: [],
      }],
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateCustomSection = useCallback((id: string, patch: Partial<CustomSection>) => {
    updateData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((section) => section.id === id ? { ...section, ...patch } : section),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteCustomSection = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((section) => section.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addCustomSectionItem = useCallback((sectionId: string) => {
    updateData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((section) => {
        if (section.id !== sectionId) return section;
        return {
          ...section,
          items: [...section.items, {
            id: generateId('item'),
            content: '',
          }],
        };
      }),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateCustomSectionItem = useCallback((sectionId: string, itemId: string, content: string) => {
    updateData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((section) => {
        if (section.id !== sectionId) return section;
        return {
          ...section,
          items: section.items.map((item) => item.id === itemId ? { ...item, content } : item),
        };
      }),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteCustomSectionItem = useCallback((sectionId: string, itemId: string) => {
    updateData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((section) => {
        if (section.id !== sectionId) return section;
        return {
          ...section,
          items: section.items.filter((item) => item.id !== itemId),
        };
      }),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const setTemplateId = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      templateId: id,
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addBlockAfter = useCallback((afterId: string | 'start', block: ResumeBlock) => {
    updateData((prev) => ({
      ...prev,
      blocks: insertBlock(prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks(), afterId, block),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateBlock = useCallback((id: string, patch: Partial<ResumeBlock>) => {
    updateData((prev) => ({
      ...prev,
      blocks: updateBlockData(prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks(), id, patch),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteBlock = useCallback((id: string) => {
    updateData((prev) => {
      const currentBlocks = prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks();
      if (currentBlocks.length <= 1) return prev;
      return {
        ...prev,
        blocks: deleteBlockData(currentBlocks, id),
        updatedAt: new Date().toISOString(),
      };
    });
  }, [updateData]);

  const duplicateBlock = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      blocks: duplicateBlockData(prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks(), id),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateBlockContent = useCallback((id: string, content: unknown) => {
    updateData((prev) => ({
      ...prev,
      blocks: updateBlockData(prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks(), id, { content }),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const updateBlockStyle = useCallback((id: string, style: Record<string, string | number>) => {
    updateData((prev) => ({
      ...prev,
      blocks: updateBlockData(prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks(), id, {
        style: { ...((prev.blocks || []).find((b) => b.id === id)?.style || {}), ...style },
      }),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const addItemToBlock = useCallback((blockId: string, item: unknown) => {
    updateData((prev) => {
      const currentBlocks = prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks();
      const block = currentBlocks.find((b) => b.id === blockId);
      if (!block) return prev;
      const items = Array.isArray(block.content) ? [...(block.content as unknown[]), item] : [item];
      return {
        ...prev,
        blocks: updateBlockData(currentBlocks, blockId, { content: items }),
        updatedAt: new Date().toISOString(),
      };
    });
  }, [updateData]);

  const updateItemInBlock = useCallback((blockId: string, itemIndex: number, patch: unknown) => {
    updateData((prev) => {
      const currentBlocks = prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks();
      const block = currentBlocks.find((b) => b.id === blockId);
      if (!block || !Array.isArray(block.content)) return prev;
      const items = block.content.map((item, idx) => (idx === itemIndex ? { ...(item as Record<string, unknown>), ...(patch as Record<string, unknown>) } : item));
      return {
        ...prev,
        blocks: updateBlockData(currentBlocks, blockId, { content: items }),
        updatedAt: new Date().toISOString(),
      };
    });
  }, [updateData]);

  const deleteItemFromBlock = useCallback((blockId: string, itemIndex: number) => {
    updateData((prev) => {
      const currentBlocks = prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks();
      const block = currentBlocks.find((b) => b.id === blockId);
      if (!block || !Array.isArray(block.content)) return prev;
      const items = block.content.filter((_, idx) => idx !== itemIndex);
      return {
        ...prev,
        blocks: updateBlockData(currentBlocks, blockId, { content: items }),
        updatedAt: new Date().toISOString(),
      };
    });
  }, [updateData]);

  const duplicateItemInBlock = useCallback((blockId: string, itemIndex: number) => {
    updateData((prev) => {
      const currentBlocks = prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks();
      const block = currentBlocks.find((b) => b.id === blockId);
      if (!block || !Array.isArray(block.content) || itemIndex < 0 || itemIndex >= block.content.length) return prev;
      const items = [...(block.content as unknown[])];
      const source = items[itemIndex];
      const content = typeof source === 'object' && source !== null ? JSON.parse(JSON.stringify(source)) : source;
      const clone = typeof content === 'object' && content !== null
        ? { ...(content as Record<string, unknown>), id: generateId('dup') }
        : { value: content, id: generateId('dup') };
      items.splice(itemIndex + 1, 0, clone);
      return {
        ...prev,
        blocks: updateBlockData(currentBlocks, blockId, { content: items }),
        updatedAt: new Date().toISOString(),
      };
    });
  }, [updateData]);

  const reorderBlockItems = useCallback((blockId: string, fromIndex: number, toIndex: number) => {
    updateData((prev) => {
      const currentBlocks = prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks();
      const block = currentBlocks.find((b) => b.id === blockId);
      if (!block || !Array.isArray(block.content)) return prev;
      const items = [...(block.content as unknown[])];
      const [moved] = items.splice(fromIndex, 1);
      items.splice(toIndex, 0, moved);
      return {
        ...prev,
        blocks: updateBlockData(currentBlocks, blockId, { content: items }),
        updatedAt: new Date().toISOString(),
      };
    });
  }, [updateData]);

  const reorderBlocks = useCallback((fromIndex: number, toIndex: number) => {
    updateData((prev) => {
      const currentBlocks = prev.blocks && prev.blocks.length > 0 ? prev.blocks : createEmptyBlocks();
      const next = [...currentBlocks];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return {
        ...prev,
        blocks: next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, [updateData]);

  const updateSection = useCallback((id: string, patch: Partial<ResumeSection>) => {
    updateData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => s.id === id ? { ...s, ...patch } : s),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const deleteSection = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const reorderSections = useCallback((fromIndex: number, toIndex: number) => {
    updateData((prev) => {
      const next = [...prev.sections];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      const reordered = next.map((s, idx) => ({ ...s, order: idx }));
      return {
        ...prev,
        sections: reordered,
        updatedAt: new Date().toISOString(),
      };
    });
  }, [updateData]);

  const replaceResume = useCallback((newData: ResumeData) => {
    replaceData(normalizeResumeData(newData));
    resumeStorage.save(normalizeResumeData(newData));
  }, [replaceData]);

  const showToast = useCallback((message: string) => {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToastMessage(message);
    toastTimeout.current = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  const createNewBlankResume = useCallback(() => {
    const list = resumeStorage.getList();
    if (list.length >= 10) {
      const oldest = [...list].sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime())[0];
      if (oldest) {
        resumeStorage.delete(oldest.id);
        showToast('Maximum 10 resumes allowed. Your oldest resume was removed automatically.');
      }
    }
    const blank = createBlankResumeData();
    replaceData(blank);
    resumeStorage.save(blank);
  }, [replaceData, showToast]);

  const value: ResumeContextValue = useMemo(() => ({
    resume: data,
    saveStatus,
    replaceResume,
    updatePersonalInfo,
    updateSummary,
    addExperience,
    updateExperience,
    deleteExperience,
    addEducation,
    updateEducation,
    deleteEducation,
    addSkill,
    updateSkill,
    deleteSkill,
    addProject,
    updateProject,
    deleteProject,
    addCertification,
    updateCertification,
    deleteCertification,
    addLanguage,
    updateLanguage,
    deleteLanguage,
    addCustomSection,
    updateCustomSection,
    deleteCustomSection,
    addCustomSectionItem,
    updateCustomSectionItem,
    deleteCustomSectionItem,
    setTemplateId,
    undo,
    redo,
    canUndo,
    canRedo,
    blocks,
    addBlockAfter,
    updateBlock,
    updateBlockContent,
    updateBlockStyle,
    deleteBlock,
    duplicateBlock,
    addItemToBlock,
    updateItemInBlock,
    deleteItemFromBlock,
    duplicateItemInBlock,
    reorderBlockItems,
    reorderBlocks,
    createNewBlankResume,
    sections,
    updateSection,
    deleteSection,
    reorderSections,
    toastMessage,
    showToast,
  }), [data, saveStatus, replaceResume, updatePersonalInfo, updateSummary, addExperience, updateExperience, deleteExperience, addEducation, updateEducation, deleteEducation, addSkill, updateSkill, deleteSkill, addProject, updateProject, deleteProject, addCertification, updateCertification, deleteCertification, addLanguage, updateLanguage, deleteLanguage, addCustomSection, updateCustomSection, deleteCustomSection, addCustomSectionItem, updateCustomSectionItem, deleteCustomSectionItem, setTemplateId, undo, redo, canUndo, canRedo, blocks, addBlockAfter, updateBlock, updateBlockContent, updateBlockStyle, deleteBlock, duplicateBlock, addItemToBlock, updateItemInBlock, deleteItemFromBlock, duplicateItemInBlock, reorderBlockItems, reorderBlocks, createNewBlankResume, sections, updateSection, deleteSection, reorderSections, toastMessage, showToast]);

  return (
    <ResumeContext.Provider value={value}>
      {children}
    </ResumeContext.Provider>
  );
};
