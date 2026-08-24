import { JobApplication } from '../types';
import { generateId } from '../types';

const STORAGE_KEY = 'loveable_job_applications';
const LIST_KEY = 'loveable_job_applications_list';

export const jobTrackerStorage = {
  list(): Array<{ id: string; companyName: string; jobTitle: string; status: string; updatedAt: number }> {
    try {
      const raw = localStorage.getItem(LIST_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  },

  getAll(): JobApplication[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as JobApplication[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  },

  getById(id: string): JobApplication | null {
    return this.getAll().find((j) => j.id === id) || null;
  },

  save(job: JobApplication): void {
    try {
      const all = this.getAll();
      const idx = all.findIndex((j) => j.id === job.id);
      const record = { ...job, updatedAt: new Date().toISOString() };
      if (idx >= 0) {
        all[idx] = record;
      } else {
        all.unshift(record);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));

      const list = this.list();
      const listIdx = list.findIndex((r) => r.id === job.id);
      const meta = { id: job.id, companyName: job.companyName, jobTitle: job.jobTitle, status: job.status, updatedAt: Date.now() };
      if (listIdx >= 0) {
        list[listIdx] = meta;
      } else {
        list.unshift(meta);
      }
      localStorage.setItem(LIST_KEY, JSON.stringify(list));
    } catch (err) {
      console.error('jobTrackerStorage.save failed:', err);
    }
  },

  create(data: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>): JobApplication {
    const now = new Date().toISOString();
    const job: JobApplication = {
      ...data,
      id: generateId('job'),
      createdAt: now,
      updatedAt: now,
    };
    this.save(job);
    return job;
  },

  delete(id: string): void {
    try {
      const all = this.getAll().filter((j) => j.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      const list = this.list().filter((r) => r.id !== id);
      localStorage.setItem(LIST_KEY, JSON.stringify(list));
    } catch (err) {
      console.error('jobTrackerStorage.delete failed:', err);
    }
  },

  duplicate(id: string): JobApplication | null {
    const original = this.getById(id);
    if (!original) return null;
    const now = new Date().toISOString();
    const duplicate: JobApplication = {
      ...original,
      id: generateId('job'),
      jobTitle: `${original.jobTitle} (Copy)`,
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
