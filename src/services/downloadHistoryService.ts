const DOWNLOADS_KEY = 'loveable_downloads';

export interface DownloadRecord {
  id: string;
  resumeId: string;
  resumeTitle: string;
  templateId: string;
  format: 'pdf' | 'docx' | 'txt' | 'html';
  timestamp: number;
  documentType: 'resume' | 'cover-letter';
}

export const downloadHistoryService = {
  list(): DownloadRecord[] {
    try {
      const raw = localStorage.getItem(DOWNLOADS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DownloadRecord[];
        if (Array.isArray(parsed)) return parsed.sort((a, b) => b.timestamp - a.timestamp);
      }
    } catch {
      // ignore
    }
    return [];
  },

  add(record: Omit<DownloadRecord, 'id' | 'timestamp'>): void {
    try {
      const downloads = this.list();
      const item: DownloadRecord = {
        ...record,
        id: `dl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
      };
      downloads.unshift(item);
      const trimmed = downloads.slice(0, 200);
      localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(trimmed));
    } catch {
      // ignore
    }
  },

  remove(id: string): void {
    try {
      const downloads = this.list().filter((d) => d.id !== id);
      localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(downloads));
    } catch {
      // ignore
    }
  },

  clear(): void {
    localStorage.removeItem(DOWNLOADS_KEY);
  },
};
