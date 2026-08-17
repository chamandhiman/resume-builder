const STORAGE_KEY = 'loveable_unlocked_templates';

export const templateAccessService = {
  getUnlockedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  },

  isTemplateUnlocked(templateId: string): boolean {
    const unlocked = this.getUnlockedIds();
    return unlocked.includes(templateId);
  },

  unlockTemplate(templateId: string): void {
    const unlocked = this.getUnlockedIds();
    if (!unlocked.includes(templateId)) {
      unlocked.push(templateId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(unlocked));
    }
  },

  getUnlockedTemplates(): string[] {
    return this.getUnlockedIds();
  },
};
