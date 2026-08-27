import { ResumeData, ResumeBlock, Experience, Education, Skill, Project, Certification, Language, CustomSection, generateId, ProfileWidgetData, ContactWidgetData, ProfileImageWidgetData, SocialLinksWidgetData } from '../types';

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
    })),
  }));
  return {
    id: generateId('blk'),
    type: 'table',
    title: 'Table',
    content: { rows: tableRows, showBorders: false, borderWidth: 1, borderColor: '#000000', cellPadding: 'medium' },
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

function socialLinksBlock(data: SocialLinksWidgetData): ResumeBlock {
  return {
    id: generateId('blk'),
    type: 'social-links',
    title: 'Social Links',
    content: data,
    visible: true,
    style: {},
  };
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
    blocks.push(headingBlock('Professional Summary'));
    blocks.push(paragraphBlock(resume.summary));
    blocks.push(dividerBlock());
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
  const cloned = { ...next[idx], id: generateId('blk') };
  next.splice(idx + 1, 0, cloned);
  return next;
}

export function ensureBlocks(resume: ResumeData): ResumeBlock[] {
  if (resume.blocks?.length) return resume.blocks;
  return migrateResumeToBlocks(resume);
}

export { headingBlock, paragraphBlock, bulletBlock, dividerBlock, spacerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, customSectionBlock, personalInfoBlock, profileBlock, contactBlock, profileImageBlock, socialLinksBlock, tableBlock };