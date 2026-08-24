import { CoverLetter } from '../types';
import { generateId } from '../types';

const STORAGE_KEY = 'loveable_cover_letters';
const LIST_KEY = 'loveable_cover_letters_list';

export const coverLetterStorage = {
  list(): Array<{ id: string; title: string; companyName: string; jobTitle: string; updatedAt: number }> {
    try {
      const raw = localStorage.getItem(LIST_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  },

  getAll(): CoverLetter[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CoverLetter[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  },

  getById(id: string): CoverLetter | null {
    return this.getAll().find((c) => c.id === id) || null;
  },

  save(coverLetter: CoverLetter): void {
    try {
      const all = this.getAll();
      const idx = all.findIndex((c) => c.id === coverLetter.id);
      const record = { ...coverLetter, updatedAt: new Date().toISOString() };
      if (idx >= 0) {
        all[idx] = record;
      } else {
        all.unshift(record);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));

      const list = this.list();
      const listIdx = list.findIndex((r) => r.id === coverLetter.id);
      const meta = { id: coverLetter.id, title: coverLetter.title, companyName: coverLetter.companyName, jobTitle: coverLetter.jobTitle, updatedAt: Date.now() };
      if (listIdx >= 0) {
        list[listIdx] = meta;
      } else {
        list.unshift(meta);
      }
      localStorage.setItem(LIST_KEY, JSON.stringify(list));
    } catch (err) {
      console.error('coverLetterStorage.save failed:', err);
    }
  },

  create(data: Omit<CoverLetter, 'id' | 'createdAt' | 'updatedAt'>): CoverLetter {
    const now = new Date().toISOString();
    const coverLetter: CoverLetter = {
      ...data,
      id: generateId('cover-letter'),
      createdAt: now,
      updatedAt: now,
    };
    this.save(coverLetter);
    return coverLetter;
  },

  delete(id: string): void {
    try {
      const all = this.getAll().filter((c) => c.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      const list = this.list().filter((r) => r.id !== id);
      localStorage.setItem(LIST_KEY, JSON.stringify(list));
    } catch (err) {
      console.error('coverLetterStorage.delete failed:', err);
    }
  },

  duplicate(id: string): CoverLetter | null {
    const original = this.getById(id);
    if (!original) return null;
    const now = new Date().toISOString();
    const duplicate: CoverLetter = {
      ...original,
      id: generateId('cover-letter'),
      title: `${original.title} Copy`,
      createdAt: now,
      updatedAt: now,
    };
    this.save(duplicate);
    return duplicate;
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LIST_KEY);
  },
};
