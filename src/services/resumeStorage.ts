import { ResumeData } from '../types';
import { defaultResumeData } from '../data/defaultResume';
import { validateResumeData } from './validation';

const STORAGE_KEY = 'loveable_resume_data';
const RESUMES_LIST_KEY = 'loveable_resumes_list';
const RESUME_PREFIX = 'loveable_resume_';

const dispatchStorageChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('resume-storage-changed'));
  }
};

const storageKeyFor = (id: string) => `${RESUME_PREFIX}${id}`;

export const resumeStorage = {
  save(data: ResumeData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      localStorage.setItem(storageKeyFor(data.id), JSON.stringify(data));
      const list = this.getList();
      const idx = list.findIndex((r) => r.id === data.id);
      const meta = { id: data.id, name: data.personalInfo.fullName, title: data.personalInfo.jobTitle, templateId: data.templateId, updatedAt: Date.now() };
      if (idx >= 0) {
        list[idx] = meta;
      } else {
        list.unshift(meta);
      }
      localStorage.setItem(RESUMES_LIST_KEY, JSON.stringify(list));
      dispatchStorageChange();
    } catch {
      // ignore
    }
  },

  load(): ResumeData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        const validated = validateResumeData(parsed);
        if (validated.personalInfo && validated.templateId) return validated;
      }
    } catch {
      // ignore
    }
    return { ...defaultResumeData, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  },

  loadById(id: string): ResumeData | null {
    try {
      const raw = localStorage.getItem(storageKeyFor(id));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as unknown;
      const validated = validateResumeData(parsed);
      if (validated.personalInfo && validated.templateId) return validated;
      return null;
    } catch {
      // ignore
    }
    return null;
  },

  delete(id: string): void {
    try {
      const current = this.load();
      if (current.id === id) {
        localStorage.removeItem(STORAGE_KEY);
      }
      localStorage.removeItem(storageKeyFor(id));
      const list = this.getList().filter((r) => r.id !== id);
      localStorage.setItem(RESUMES_LIST_KEY, JSON.stringify(list));
      dispatchStorageChange();
    } catch {
      // ignore
    }
  },

  getList(): Array<{ id: string; name: string; title: string; templateId: string; updatedAt: number }> {
    try {
      const raw = localStorage.getItem(RESUMES_LIST_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  },

  hasLocalResume(): boolean {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as unknown;
      const validated = validateResumeData(parsed);
      return !!(validated.personalInfo && validated.templateId);
    } catch {
      return false;
    }
  },

  clear(): void {
    try {
      const list = this.getList();
      list.forEach((r) => localStorage.removeItem(storageKeyFor(r.id)));
    } catch {
      // ignore
    }
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(RESUMES_LIST_KEY);
  },
};
