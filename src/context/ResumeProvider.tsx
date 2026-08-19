import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ResumeData, PersonalInfo, Experience, Education, Skill, Project, Certification, Language, generateId } from '../types';
import { useResumeEditor } from '../hooks/useResumeEditor';
import { resumeStorage } from '../services/resumeStorage';
import { cloudResumeService } from '../services/cloudResumeService';
import { useAuth } from '../hooks/useAuth';
import { ResumeContext, ResumeContextValue } from './ResumeContext';

interface Props {
  children: React.ReactNode;
}

export const ResumeProvider: React.FC<Props> = ({ children }) => {
  const { user } = useAuth();
  const [initialData] = useState<ResumeData>(() => resumeStorage.load());
  const { data, updateData, replaceData, undo, redo, canUndo, canRedo } = useResumeEditor(initialData);

  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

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
        company: 'New Company',
        position: 'Position',
        startDate: '2024',
        endDate: 'Present',
        current: true,
        description: ['Add your responsibilities and achievements here.'],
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
        institution: 'University / School',
        degree: 'Degree',
        field: 'Field of Study',
        startDate: '2020',
        endDate: '2024',
        description: 'Add details about your education.',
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
      skills: [...prev.skills, { id: generateId('skill'), name: 'New Skill', level: 3 }],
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
        name: 'New Project',
        description: 'Project description',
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
        name: 'New Certification',
        issuer: 'Issuer',
        date: '2024',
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
      languages: [...prev.languages, { id: generateId('lang'), name: 'New Language', proficiency: 'Basic' }],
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

  const setTemplateId = useCallback((id: string) => {
    updateData((prev) => ({
      ...prev,
      templateId: id,
      updatedAt: new Date().toISOString(),
    }));
  }, [updateData]);

  const replaceResume = useCallback((newData: ResumeData) => {
    replaceData(newData);
    resumeStorage.save(newData);
  }, [replaceData]);

  const value: ResumeContextValue = {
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
    setTemplateId,
    undo,
    redo,
    canUndo,
    canRedo,
  };

  return (
    <ResumeContext.Provider value={value}>
      {children}
    </ResumeContext.Provider>
  );
};
