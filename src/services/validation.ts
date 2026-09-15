import { ResumeData, PersonalInfo, Experience, Education, Skill, Project, Certification, Language, ResumeBlock, CustomSection, CustomSectionItem, ResumeSection } from '../types';
import { defaultResumeData } from '../data/defaultResume';

function stripHtml(value: string | undefined | null): string {
  if (!value) return '';
  return value.replace(/<[^>]*>/g, '').trim();
}

function sanitizePersonalInfo(info: unknown): PersonalInfo {
  const raw = (info as Partial<PersonalInfo>) || {};
  return {
    fullName: stripHtml(raw.fullName) || defaultResumeData.personalInfo.fullName,
    jobTitle: stripHtml(raw.jobTitle) || defaultResumeData.personalInfo.jobTitle,
    email: stripHtml(raw.email) || defaultResumeData.personalInfo.email,
    phone: stripHtml(raw.phone) || defaultResumeData.personalInfo.phone,
    location: stripHtml(raw.location) || defaultResumeData.personalInfo.location,
    linkedin: raw.linkedin ? stripHtml(raw.linkedin) : defaultResumeData.personalInfo.linkedin,
    github: raw.github ? stripHtml(raw.github) : defaultResumeData.personalInfo.github,
    website: raw.website ? stripHtml(raw.website) : defaultResumeData.personalInfo.website,
    photo: raw.photo || defaultResumeData.personalInfo.photo,
  };
}

function sanitizeExperience(experience: unknown): Experience[] {
  if (!Array.isArray(experience)) return defaultResumeData.experience;
  return experience.map((exp: unknown) => {
    const e = exp as Partial<Experience>;
    return {
      id: typeof e.id === 'string' ? e.id : `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      company: stripHtml(e.company) || '',
      position: stripHtml(e.position) || '',
      location: e.location ? stripHtml(e.location) : undefined,
      startDate: e.startDate ? stripHtml(e.startDate) : '',
      endDate: e.endDate ? stripHtml(e.endDate) : undefined,
      current: typeof e.current === 'boolean' ? e.current : false,
      description: Array.isArray(e.description)
        ? e.description.map((d: unknown) => stripHtml(d as string))
        : [''],
    };
  });
}

function sanitizeEducation(education: unknown): Education[] {
  if (!Array.isArray(education)) return defaultResumeData.education;
  return education.map((edu: unknown) => {
    const e = edu as Partial<Education>;
    return {
      id: typeof e.id === 'string' ? e.id : `edu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      institution: stripHtml(e.institution) || '',
      degree: stripHtml(e.degree) || '',
      field: e.field ? stripHtml(e.field) : undefined,
      startDate: e.startDate ? stripHtml(e.startDate) : undefined,
      endDate: e.endDate ? stripHtml(e.endDate) : undefined,
      description: e.description ? stripHtml(e.description) : undefined,
    };
  });
}

function sanitizeSkills(skills: unknown): Skill[] {
  if (!Array.isArray(skills)) return defaultResumeData.skills;
  return skills.map((skill: unknown) => {
    const s = skill as Partial<Skill>;
    return {
      id: typeof s.id === 'string' ? s.id : `skill-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: stripHtml(s.name) || '',
      level: typeof s.level === 'number' ? s.level : undefined,
    };
  });
}

function sanitizeProjects(projects: unknown): Project[] {
  if (!Array.isArray(projects)) return defaultResumeData.projects;
  return projects.map((proj: unknown) => {
    const p = proj as Partial<Project>;
    const rawDesc = Array.isArray(p.description) ? p.description : [stripHtml(p.description || '')].filter(Boolean);
    return {
      id: typeof p.id === 'string' ? p.id : `proj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: stripHtml(p.name) || '',
      description: rawDesc.map((d) => stripHtml(d)),
      technologies: Array.isArray(p.technologies) ? p.technologies.map((t: unknown) => stripHtml(t as string)) : [],
      url: p.url ? stripHtml(p.url) : undefined,
    };
  });
}

function sanitizeCertifications(certifications: unknown): Certification[] {
  if (!Array.isArray(certifications)) return defaultResumeData.certifications;
  return certifications.map((cert: unknown) => {
    const c = cert as Partial<Certification>;
    return {
      id: typeof c.id === 'string' ? c.id : `cert-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: stripHtml(c.name) || '',
      issuer: c.issuer ? stripHtml(c.issuer) : undefined,
      date: c.date ? stripHtml(c.date) : undefined,
      url: c.url ? stripHtml(c.url) : undefined,
    };
  });
}

function sanitizeLanguages(languages: unknown): Language[] {
  if (!Array.isArray(languages)) return defaultResumeData.languages;
  return languages.map((lang: unknown) => {
    const l = lang as Partial<Language>;
    return {
      id: typeof l.id === 'string' ? l.id : `lang-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: stripHtml(l.name) || '',
      proficiency: l.proficiency ? stripHtml(l.proficiency) : undefined,
    };
  });
}

function sanitizeCustomSections(customSections: unknown): CustomSection[] {
  if (!Array.isArray(customSections)) return [];
  return customSections.map((section: unknown) => {
    const s = section as Partial<CustomSection>;
    return {
      id: typeof s.id === 'string' ? s.id : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: stripHtml(s.title) || 'Custom Section',
      items: Array.isArray(s.items)
        ? s.items.map((item: unknown) => {
            const i = item as Partial<CustomSectionItem>;
            return {
              id: typeof i.id === 'string' ? i.id : `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              content: stripHtml(i.content) || '',
            };
          })
        : [],
    };
  });
}

function sanitizeSections(sections: unknown): ResumeSection[] {
  if (!Array.isArray(sections) || sections.length === 0) return defaultResumeData.sections;
  return sections.map((s: unknown) => {
    const section = s as Partial<ResumeSection>;
    return {
      id: typeof section.id === 'string' ? section.id : `sec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: typeof section.type === 'string' ? section.type : 'summary',
      title: stripHtml(section.title) || 'Section',
      visible: typeof section.visible === 'boolean' ? section.visible : true,
      order: typeof section.order === 'number' ? section.order : 0,
    };
  });
}

export function validateResumeData(raw: unknown): ResumeData {
  if (!raw || typeof raw !== 'object') return { ...defaultResumeData };

  const obj = raw as Partial<ResumeData>;

  const personalInfo = sanitizePersonalInfo(obj.personalInfo);
  const experience = sanitizeExperience(obj.experience);
  const education = sanitizeEducation(obj.education);
  const skills = sanitizeSkills(obj.skills);
  const projects = sanitizeProjects(obj.projects);
  const certifications = sanitizeCertifications(obj.certifications);
  const languages = sanitizeLanguages(obj.languages);
  const customSections = sanitizeCustomSections(obj.customSections);
  const sections = sanitizeSections((obj as any).sections);

  return {
    id: typeof obj.id === 'string' ? obj.id : defaultResumeData.id,
    templateId: typeof obj.templateId === 'string' ? obj.templateId : defaultResumeData.templateId,
    personalInfo,
    summary: typeof obj.summary === 'string' ? stripHtml(obj.summary) : defaultResumeData.summary,
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
    customSections,
    blocks: Array.isArray(obj.blocks)
      ? obj.blocks
          .filter((b: unknown) => b && typeof b === 'object' && typeof (b as Partial<ResumeBlock>).id === 'string')
          .map((b: unknown) => {
            const block = b as Partial<ResumeBlock>;
            return {
              ...block,
              id: typeof block.id === 'string' ? block.id : `blk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              type: typeof block.type === 'string' ? block.type : 'paragraph',
              content: typeof block.content === 'string' ? stripHtml(block.content) : block.content,
            };
          })
      : defaultResumeData.blocks,
    sections,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}