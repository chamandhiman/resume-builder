import { ResumeData, ResumeBlock, Experience, Education, Skill, Project, Certification, Language, CustomSection, generateId, ProfileWidgetData, ContactWidgetData, ProfileImageWidgetData, SocialLinksWidgetData } from '../types';
import { SOCIAL_PLATFORMS } from '../config/socialPlatforms';

export type { ResumeBlock } from '../types';

const HEADING_STYLE_BASE: Record<string, string | number> = {
  fontSize: 16,
  fontWeight: '700',
  color: '#1a1a1a',
  marginTop: 18,
  marginBottom: 6,
};

const BODY_STYLE_BASE: Record<string, string | number> = {
  fontSize: 12,
  color: '#333333',
  lineHeight: 1.6,
};

function headingBlock(title: string, style?: Record<string, string | number>): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'heading',
    content: title,
    style: { ...HEADING_STYLE_BASE, ...style },
  };
}

function paragraphBlock(text: string, style?: Record<string, string | number>): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'paragraph',
    content: text,
    style: { ...BODY_STYLE_BASE, ...style },
  };
}

function summaryBlock(title: string, text: string, style?: Record<string, string | number>): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'summary',
    content: { title, text },
    style: { ...HEADING_STYLE_BASE, ...BODY_STYLE_BASE, ...style },
  };
}

function bulletBlock(text: string, style?: Record<string, string | number>): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'bullet-list',
    content: [text],
    style: { ...BODY_STYLE_BASE, ...style },
  };
}

function dividerBlock(): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'divider',
    content: null,
    style: { marginTop: 10, marginBottom: 10, borderTop: '1px solid #e5e7eb' },
  };
}

function spacerBlock(height = 16): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'spacer',
    content: { height },
    style: {},
  };
}

function tableBlock(rows = 3, cols = 3): ResumeBlock {
  const tableRows = Array.from({ length: rows }, (_, r) => ({
    id: generateId('row'),
    cells: Array.from({ length: cols }, (_, c) => ({
      id: generateId('cell'),
      content: r === 0 ? `Header ${c + 1}` : `Cell ${r * cols + c + 1}`,
      colspan: 1,
      rowspan: 1,
      style: {},
    })),
  }));
  return {
    id: generateId('blk'),
    type: 'table',
    title: 'Table',
    content: {
      rows: tableRows,
      showBorders: true,
      borderWidth: 1,
      borderColor: '#000000',
      borderStyle: 'solid',
      borderRadius: 0,
      cellPadding: 'medium',
      cellBackground: '',
      textAlign: 'left',
      verticalAlign: 'middle',
      columnWidths: Array.from({ length: cols }, () => ''),
      rowHeights: Array.from({ length: rows }, () => ''),
    },
    style: {},
  };
}

function experienceBlock(items: Experience[]): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'experience',
    title: 'Experience',
    content: items,
    visible: true,
    style: {},
  };
}

function educationBlock(items: Education[]): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'education',
    title: 'Education',
    content: items,
    visible: true,
    style: {},
  };
}

function skillsBlock(items: Skill[]): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'skills',
    title: 'Skills',
    content: items,
    visible: true,
    style: {},
  };
}

function projectsBlock(items: Project[]): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'projects',
    title: 'Projects',
    content: items,
    visible: true,
    style: {},
  };
}

function certificationsBlock(items: Certification[]): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'certifications',
    title: 'Certifications',
    content: items,
    visible: true,
    style: {},
  };
}

function languagesBlock(items: Language[]): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'languages',
    title: 'Languages',
    content: items,
    visible: true,
    style: {},
  };
}

function customSectionBlock(title: string, items: { id: string; content: string }[]): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'custom-section',
    title,
    content: items,
    visible: true,
    style: {},
  };
}

function personalInfoBlock(info: { fullName: string; jobTitle: string; email: string; phone: string; location: string; linkedin?: string; github?: string; website?: string; photo?: string }): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'personal-info',
    title: 'Personal Information',
    content: info,
    visible: true,
    style: {},
  };
}

function profileBlock(data: ProfileWidgetData): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'profile',
    title: 'Profile',
    content: data,
    visible: true,
    style: {},
  };
}

function contactBlock(data: ContactWidgetData): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'contact',
    title: 'Contact Information',
    content: data,
    visible: true,
    style: {},
  };
}

function profileImageBlock(data: ProfileImageWidgetData): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'profile-image',
    title: 'Profile Image',
    content: data,
    visible: true,
    style: {},
  };
}

function socialLinksBlock(data?: SocialLinksWidgetData | { linkedin?: string; github?: string; website?: string }): ResumeBlock {
  let items: { id: string; platform: string; label: string; value: string }[] = [];
  if (data && 'items' in data && Array.isArray((data as any).items)) {
    items = (data as SocialLinksWidgetData).items.map((item) => ({
      id: item.id || generateId('sl'),
      platform: item.platform || 'website',
      label: item.label || 'Website',
      value: item.value || '',
    }));
  } else if (data) {
    const legacy = data as { linkedin?: string; github?: string; website?: string };
    const fields: { key: string; platform: string; label: string }[] = [
      { key: 'linkedin', platform: 'linkedin', label: 'LinkedIn' },
      { key: 'github', platform: 'github', label: 'GitHub' },
      { key: 'website', platform: 'website', label: 'Website' },
    ];
    for (const field of fields) {
      const value = legacy[field.key as keyof typeof legacy];
      if (typeof value === 'string' && value.trim()) {
        items.push({ id: generateId('sl'), platform: field.platform, label: field.label, value });
      }
    }
  }

  if (items.length === 0) {
    const defaults: { platform: string; label: string; value: string }[] = [
      { platform: 'linkedin', label: 'LinkedIn', value: 'linkedin.com/in/username' },
      { platform: 'github', label: 'GitHub', value: 'github.com/username' },
      { platform: 'website', label: 'Website', value: 'yourwebsite.com' },
    ];
    items = defaults.map((item) => ({
      id: generateId('sl'),
      platform: item.platform,
      label: item.label,
      value: item.value,
    }));
  }

  return {
    id: generateId('blk'),
    type: 'social-links',
    title: 'Social Links',
    content: items,
    visible: true,
    style: {},
  };
}

function migrateSocialLinksBlock(block: ResumeBlock): ResumeBlock {
  if (block.type !== 'social-links') return block;
  const content = block.content as any;
  if (!content) return block;
  if (Array.isArray(content)) {
    const migrated = content.map((item: any) => {
      if (item && typeof item === 'object' && item.id && (item.platform || item.value)) {
        return {
          id: item.id,
          platform: item.platform || inferPlatformFromValue(item.value) || 'website',
          label: item.label || inferLabelFromValue(item.value) || 'Website',
          value: item.value || '',
        };
      }
      return { id: generateId('sl'), platform: 'website', label: 'Website', value: typeof item === 'string' ? item : '' };
    });
    return { ...block, content: migrated };
  }

  const items: { id: string; platform: string; label: string; value: string }[] = [];
  if (content.items && Array.isArray(content.items)) {
    for (const item of content.items) {
      const value = typeof item === 'string' ? item : (item?.value || '');
      const platform = (item && typeof item === 'object' && item.platform) ? item.platform : inferPlatformFromValue(value) || 'website';
      const label = (item && typeof item === 'object' && item.label) ? item.label : inferLabelFromValue(value) || 'Website';
      items.push({ id: item?.id || generateId('sl'), platform, label, value });
    }
    return { ...block, content: items };
  }

  const fields = ['linkedin', 'github', 'website'];
  for (const key of fields) {
    const value = content[key];
    if (typeof value === 'string' && value.trim()) {
      const platform = key === 'linkedin' ? 'linkedin' : key === 'github' ? 'github' : 'website';
      const label = key === 'linkedin' ? 'LinkedIn' : key === 'github' ? 'GitHub' : 'Website';
      items.push({ id: generateId('sl'), platform, label, value });
    }
  }

  return { ...block, content: items };
}

function inferPlatformFromValue(value: string): string | null {
  const lower = value.toLowerCase();
  if (lower.includes('linkedin.com')) return 'linkedin';
  if (lower.includes('github.com')) return 'github';
  if (lower.includes('facebook.com')) return 'facebook';
  if (lower.includes('instagram.com')) return 'instagram';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('x.com') || lower.includes('twitter.com')) return 'twitter';
  if (lower.includes('tiktok.com')) return 'tiktok';
  if (lower.includes('dribbble.com')) return 'dribbble';
  if (lower.includes('behance.net')) return 'behance';
  if (lower.includes('discord.gg') || lower.includes('discord.com')) return 'discord';
  if (lower.includes('t.me')) return 'telegram';
  if (lower.includes('medium.com')) return 'medium';
  if (lower.includes('stackoverflow.com')) return 'stackoverflow';
  if (lower.startsWith('mailto:')) return 'email';
  return null;
}

function inferLabelFromValue(value: string): string | null {
  const platform = inferPlatformFromValue(value);
  if (!platform) return null;
  const entry = SOCIAL_PLATFORMS.find((p) => p.id === platform);
  return entry ? entry.label : null;
}

export function migrateResumeToBlocks(resume: ResumeData): ResumeBlock[] {
  const blocks: ResumeBlock[] = [];

  if (resume.personalInfo.fullName || resume.personalInfo.email) {
    blocks.push(personalInfoBlock({
      fullName: resume.personalInfo.fullName,
      jobTitle: resume.personalInfo.jobTitle,
      email: resume.personalInfo.email,
      phone: resume.personalInfo.phone,
      location: resume.personalInfo.location,
      linkedin: resume.personalInfo.linkedin,
      github: resume.personalInfo.github,
      website: resume.personalInfo.website,
    }));
  }

  if (resume.summary) {
    blocks.push(summaryBlock('Professional Summary', resume.summary));
  }

  if (resume.experience.length) {
    blocks.push(experienceBlock(resume.experience));
  }

  if (resume.education.length) {
    blocks.push(educationBlock(resume.education));
  }

  if (resume.skills.length) {
    blocks.push(skillsBlock(resume.skills));
  }

  if (resume.projects.length) {
    blocks.push(projectsBlock(resume.projects));
  }

  if (resume.certifications.length) {
    blocks.push(certificationsBlock(resume.certifications));
  }

  if (resume.languages.length) {
    blocks.push(languagesBlock(resume.languages));
  }

  resume.customSections.forEach((section) => {
    blocks.push(customSectionBlock(section.title, section.items));
  });

  return blocks;
}

export function createEmptyBlocks(): ResumeBlock[] {
  return [];
}

export function insertBlock(blocks: ResumeBlock[], afterId: string | 'start', block: ResumeBlock): ResumeBlock[] {
  if (afterId === 'start') {
    return [block, ...blocks];
  }
  const idx = blocks.findIndex((b) => b.id === afterId);
  if (idx === -1) return [...blocks, block];
  const next = [...blocks];
  next.splice(idx + 1, 0, block);
  return next;
}

export function updateBlock(blocks: ResumeBlock[], id: string, patch: Partial<ResumeBlock>): ResumeBlock[] {
  return blocks.map((b) => (b.id === id ? { ...b, ...patch } : b));
}

export function deleteBlock(blocks: ResumeBlock[], id: string): ResumeBlock[] {
  return blocks.filter((b) => b.id !== id);
}

export function duplicateBlock(blocks: ResumeBlock[], id: string): ResumeBlock[] {
  const idx = blocks.findIndex((b) => b.id === id);
  if (idx === -1) return blocks;
  const next = [...blocks];
  const source = next[idx];
  const content = typeof source.content === 'object' && source.content !== null
    ? JSON.parse(JSON.stringify(source.content))
    : source.content;
  const cloned: ResumeBlock = {
    ...source,
    id: generateId('blk'),
    content,
  };
  next.splice(idx + 1, 0, cloned);
  return next;
}

function migratePersonalInfoBlock(block: ResumeBlock): ResumeBlock[] {
  if (block.type !== 'personal-info') return [block];
  const content = block.content as any;
  if (!content || typeof content !== 'object') return [block];
  const photo = content.photo;
  if (!photo) return [block];

  const { photo: _photo, ...rest } = content;
  const infoBlock: ResumeBlock = {
    ...block,
    content: rest,
  };
  const imageBlock: ResumeBlock = {
    id: generateId('blk'),
    type: 'profile-image',
    title: 'Profile Image',
    content: { photo },
    visible: true,
    style: {},
  };

  return [infoBlock, imageBlock];
}

export function ensureBlocks(resume: ResumeData): ResumeBlock[] {
  if (resume.blocks?.length) {
    const migrated = resume.blocks.map((block) => migrateSocialLinksBlock(block)).flatMap((block) => migratePersonalInfoBlock(block));
    return migrateSummaryBlocks(migrated);
  }
  return migrateResumeToBlocks(resume);
}

function migrateSummaryBlocks(blocks: ResumeBlock[]): ResumeBlock[] {
  const headingIndex = blocks.findIndex((block) => {
    const text = typeof block.content === 'string' ? block.content : '';
    return block.type === 'heading' && /^(professional\s+summary|summary|about\s+me|about)$/i.test(text.trim());
  });
  if (headingIndex === -1 || headingIndex + 1 >= blocks.length) return blocks;
  const headingBlock = blocks[headingIndex];
  const nextBlock = blocks[headingIndex + 1];
  const summaryText = typeof nextBlock.content === 'string' ? nextBlock.content : '';
  if (nextBlock.type !== 'paragraph' || !summaryText.trim()) return blocks;
  const summary: ResumeBlock = {
    id: headingBlock.id,
    type: 'summary',
    content: { title: (typeof headingBlock.content === 'string' ? headingBlock.content : '').trim(), text: summaryText },
    style: { ...(headingBlock.style || {}), ...(nextBlock.style || {}) },
  };
  const before = blocks.slice(0, headingIndex);
  const after = blocks.slice(headingIndex + 2);
  return [...before, summary, ...after];
}

export { headingBlock, paragraphBlock, summaryBlock, bulletBlock, dividerBlock, spacerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, customSectionBlock, personalInfoBlock, profileBlock, contactBlock, profileImageBlock, socialLinksBlock, tableBlock };