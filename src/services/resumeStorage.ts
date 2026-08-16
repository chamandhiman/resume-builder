import { ResumeData } from '../types';
import { defaultResumeData } from '../data/defaultResume';

const STORAGE_KEY = 'loveable_resume_data';
const RESUMES_LIST_KEY = 'loveable_resumes_list';

export const resumeStorage = {
  save(data: ResumeData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      // Also save to list
      const list = this.getList();
      const idx = list.findIndex((r) => r.id === data.id);
      const meta = { id: data.id, name: data.name, title: data.title, updatedAt: Date.now() };
      if (idx >= 0) {
        list[idx] = meta;
      } else {
        list.unshift(meta);
      }
      localStorage.setItem(RESUMES_LIST_KEY, JSON.stringify(list));
    } catch (err) {
      console.error('resumeStorage.save failed:', err);
    }
  },

  load(id?: string): ResumeData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ResumeData;
        if (!id || parsed.id === id) return parsed;
      }
    } catch (err) {
      console.error('resumeStorage.load failed:', err);
    }
    return { ...defaultResumeData };
  },

  delete(id: string): void {
    try {
      const current = this.load();
      if (current.id === id) {
        localStorage.removeItem(STORAGE_KEY);
      }
      const list = this.getList().filter((r) => r.id !== id);
      localStorage.setItem(RESUMES_LIST_KEY, JSON.stringify(list));
    } catch (err) {
      console.error('resumeStorage.delete failed:', err);
    }
  },

  getList(): Array<{ id: string; name: string; title: string; updatedAt: number }> {
    try {
      const raw = localStorage.getItem(RESUMES_LIST_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(RESUMES_LIST_KEY);
  },
};
