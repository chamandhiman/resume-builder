const ACTIVITIES_KEY = 'loveable_activities';

export interface Activity {
  id: string;
  type: 'resume_created' | 'resume_updated' | 'resume_downloaded' | 'template_changed' | 'resume_imported' | 'resume_duplicated' | 'resume_deleted' | 'download_history_deleted' | 'download_history_cleared' | 'category_viewed' | 'cover_letter_created' | 'cover_letter_updated' | 'cover_letter_duplicated' | 'cover_letter_deleted' | 'cover_letter_downloaded' | 'job_created' | 'job_updated' | 'job_deleted' | 'job_duplicated' | 'job_status_changed';
  label: string;
  description: string;
  timestamp: number;
}

export const activityService = {
  list(): Activity[] {
    try {
      const raw = localStorage.getItem(ACTIVITIES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Activity[];
        if (Array.isArray(parsed)) return parsed.sort((a, b) => b.timestamp - a.timestamp);
      }
    } catch {
      // ignore
    }
    return [];
  },

  add(activity: Omit<Activity, 'id' | 'timestamp'>): void {
    try {
      const activities = this.list();
      const item: Activity = {
        ...activity,
        id: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
      };
      activities.unshift(item);
      const trimmed = activities.slice(0, 100);
      localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(trimmed));
    } catch {
      // ignore
    }
  },

  clear(): void {
    localStorage.removeItem(ACTIVITIES_KEY);
  },
};
