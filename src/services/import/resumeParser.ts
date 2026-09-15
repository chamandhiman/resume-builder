import { ResumeData, PersonalInfo, Experience, Education, Skill, Project, Certification, Language, generateId, ResumeSection } from '../../types';
import { ExtractedResume, ImportWarning } from './types';
import { createEmptyBlocks } from '../resumeBlocks';

const DEFAULT_SECTIONS: ResumeSection[] = [
  { id: 'sec-summary', type: 'summary', title: 'Summary', visible: true, order: 0 },
  { id: 'sec-experience', type: 'experience', title: 'Experience', visible: true, order: 1 },
  { id: 'sec-education', type: 'education', title: 'Education', visible: true, order: 2 },
  { id: 'sec-skills', type: 'skills', title: 'Skills', visible: true, order: 3 },
  { id: 'sec-projects', type: 'projects', title: 'Projects', visible: true, order: 4 },
  { id: 'sec-certifications', type: 'certifications', title: 'Certifications', visible: true, order: 5 },
  { id: 'sec-languages', type: 'languages', title: 'Languages', visible: true, order: 6 },
];

const SECTION_HEADINGS: Record<string, string[]> = {
  summary: ['summary', 'profile', 'professional summary', 'about me', 'about', 'objective', 'professional profile'],
  experience: ['experience', 'work experience', 'employment', 'professional experience', 'work history', 'career history'],
  education: ['education', 'academic background', 'academics', 'qualifications'],
  skills: ['skills', 'technical skills', 'core skills', 'key skills', 'competencies'],
  projects: ['projects', 'personal projects', 'key projects', 'relevant projects'],
  certifications: ['certifications', 'certificates', 'certifications & awards', 'awards & certifications'],
  languages: ['languages', 'language proficiency', 'spoken languages'],
};

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX = /(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/;
const LINKEDIN_REGEX = /linkedin\.com\/in\/[a-zA-Z0-9_-]+/i;
const GITHUB_REGEX = /github\.com\/[a-zA-Z0-9_-]+/i;
const URL_REGEX = /(https?:\/\/[^\s]+)/i;

const DATE_RANGE_REGEX = /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|January|February|March|April|May|June|July|August|September|October|November|December|\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{4})\s*[\-–—to]+\s*(Present|Present|Current|\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}|\d{4})/i;

const DEGREE_KEYWORDS = [
  'bachelor', 'master', 'b.tech', 'b.e.', 'bca', 'mca', 'mba', 'm.tech', 'ph.d', 'phd',
  'b.sc', 'm.sc', 'b.com', 'm.com', 'diploma', 'associate', 'undergraduate', 'graduate'
];

const BULLET_PREFIXES = ['•', '●', '◦', '▪', '▸', '-', '*', '→'];

function detectSections(text: string): Record<string, number[]> {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  const positions: Record<string, number[]> = {};

  for (const [section, headings] of Object.entries(SECTION_HEADINGS)) {
    positions[section] = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (headings.some((h) => line === h || line === h + ':' || line === h + 's' || line === h + 's:')) {
        positions[section].push(i);
      }
    }
  }

  return positions;
}

function extractEmail(text: string): string | undefined {
  const match = text.match(EMAIL_REGEX);
  return match ? match[0] : undefined;
}

function extractPhone(text: string): string | undefined {
  const match = text.match(PHONE_REGEX);
  if (match) {
    const phone = match[0].trim();
    if (phone.length >= 7 && phone.replace(/\D/g, '').length >= 7) {
      return phone;
    }
  }
  return undefined;
}

function extractLinkedIn(text: string): string | undefined {
  const match = text.match(LINKEDIN_REGEX);
  return match ? 'https://' + match[0] : undefined;
}

function extractGitHub(text: string): string | undefined {
  const match = text.match(GITHUB_REGEX);
  return match ? 'https://' + match[0] : undefined;
}

function extractWebsite(text: string): string | undefined {
  const match = text.match(URL_REGEX);
  if (match) {
    const url = match[0];
    if (!url.includes('linkedin.com') && !url.includes('github.com') && !url.includes('@')) {
      return url;
    }
  }
  return undefined;
}

function extractLocation(text: string): string | undefined {
  const locationPatterns = [
    /([A-Z][a-zA-Z\s]+,\s*[A-Z]{2})/,
    /([A-Z][a-zA-Z\s]+,\s*[A-Za-z\s]+)/,
    /(City:\s*[^\n]+)/i,
    /(Location:\s*[^\n]+)/i,
  ];
  for (const pattern of locationPatterns) {
    const match = text.match(pattern);
    if (match) return match[1].trim();
  }
  return undefined;
}

function extractName(text: string): string | undefined {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  for (const line of lines.slice(0, 5)) {
    const cleaned = line.replace(/[•●]/g, '').trim();
    if (cleaned.length > 2 && cleaned.length < 60 && !EMAIL_REGEX.test(cleaned) && !PHONE_REGEX.test(cleaned) && !cleaned.includes('@')) {
      if (!cleaned.match(/^(Summary|Profile|Experience|Education|Skills|Projects|Certifications|Languages)/i)) {
        return cleaned;
      }
    }
  }
  return undefined;
}

function extractJobTitle(text: string, name?: string): string | undefined {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  if (!name) return undefined;
  const nameIndex = lines.findIndex((l) => l === name || l.includes(name));
  if (nameIndex >= 0 && nameIndex + 1 < lines.length) {
    const next = lines[nameIndex + 1];
    if (next && !EMAIL_REGEX.test(next) && !PHONE_REGEX.test(next) && next.length < 80) {
      return next;
    }
  }
  return undefined;
}

function extractSummary(text: string, sections: Record<string, number[]>): string | undefined {
  if (!sections.summary || sections.summary.length === 0) return undefined;
  const start = sections.summary[0] + 1;
  const nextSection = Object.entries(sections)
    .filter(([key]) => key !== 'summary')
    .flatMap(([, positions]) => positions)
    .filter((pos) => pos > start)
    .sort((a, b) => a - b)[0];

  const end = nextSection ?? text.split(/\r?\n/).length;
  const lines = text.split(/\r?\n/).slice(start, end).map((l) => l.trim()).filter((l) => l.length > 0);
  return lines.join(' ').trim() || undefined;
}

function extractExperience(text: string, sections: Record<string, number[]>): Experience[] {
  if (!sections.experience || sections.experience.length === 0) return [];
  
  const start = sections.experience[0] + 1;
  const nextSection = Object.entries(sections)
    .filter(([key]) => key !== 'experience')
    .flatMap(([, positions]) => positions)
    .filter((pos) => pos > start)
    .sort((a, b) => a - b)[0];

  const end = nextSection ?? text.split(/\r?\n/).length;
  const lines = text.split(/\r?\n/).slice(start, end).map((l) => l.trim()).filter((l) => l.length > 0);

  const experiences: Experience[] = [];
  let current: Partial<Experience> | null = null;
  let bulletBuffer: string[] = [];

  const flushCurrent = () => {
    if (!current) return;
    if (current.company || current.position || current.description) {
      experiences.push({
        id: generateId('exp'),
        company: current.company || 'Company',
        position: current.position || 'Position',
        startDate: current.startDate || '',
        endDate: current.endDate || 'Present',
        current: current.endDate?.toLowerCase().includes('present') ?? false,
        description: bulletBuffer.length > 0 ? bulletBuffer : (current.description?.length ? current.description : ['Responsibilities and achievements.']),
        location: current.location || '',
      });
    }
    current = null;
    bulletBuffer = [];
  };

  for (const line of lines) {
    const isBullet = BULLET_PREFIXES.some((p) => line.startsWith(p));
    const hasDate = DATE_RANGE_REGEX.test(line);

    if (isBullet) {
      const bulletText = line.replace(/^[•●◦▪▸\-\*\→]\s*/, '').trim();
      if (bulletText) bulletBuffer.push(bulletText);
      continue;
    }

    if (hasDate) {
      flushCurrent();
      current = {
        startDate: '',
        endDate: '',
        description: [],
        location: '',
      };
      const dateMatch = line.match(DATE_RANGE_REGEX);
      if (dateMatch) {
        current.startDate = dateMatch[1];
        current.endDate = dateMatch[2];
        current.current = dateMatch[2].toLowerCase().includes('present') || dateMatch[2].toLowerCase().includes('current');
      }
      const remaining = line.replace(dateMatch ? dateMatch[0] : '', '').trim();
      if (remaining && remaining.length < 100) {
        if (!current.company) {
          current.company = remaining;
        } else if (!current.position) {
          current.position = remaining;
        }
      }
      continue;
    }

    if (line.length > 0 && line.length < 100) {
      flushCurrent();
      current = {
        company: line,
        position: '',
        startDate: '',
        endDate: '',
        description: [],
        location: '',
      };
    }
  }

  flushCurrent();
  return experiences;
}

function extractEducation(text: string, sections: Record<string, number[]>): Education[] {
  if (!sections.education || sections.education.length === 0) return [];

  const start = sections.education[0] + 1;
  const nextSection = Object.entries(sections)
    .filter(([key]) => key !== 'education')
    .flatMap(([, positions]) => positions)
    .filter((pos) => pos > start)
    .sort((a, b) => a - b)[0];

  const end = nextSection ?? text.split(/\r?\n/).length;
  const lines = text.split(/\r?\n/).slice(start, end).map((l) => l.trim()).filter((l) => l.length > 0);

  const educations: Education[] = [];
  let current: Partial<Education> | null = null;

  const flushCurrent = () => {
    if (!current) return;
    if (current.institution || current.degree) {
      educations.push({
        id: generateId('edu'),
        institution: current.institution || 'Institution',
        degree: current.degree || 'Degree',
        field: current.field || '',
        startDate: current.startDate || '',
        endDate: current.endDate || '',
        description: current.description || '',
      });
    }
    current = null;
  };

  for (const line of lines) {
    const hasDate = DATE_RANGE_REGEX.test(line);
    const isDegree = DEGREE_KEYWORDS.some((k) => line.toLowerCase().includes(k));
    const isInstitution = /university|college|institute|school|academy/i.test(line);

    if (hasDate || isDegree || isInstitution) {
      flushCurrent();
      current = {
        institution: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        description: '',
      };
      if (isInstitution) current.institution = line;
      if (isDegree) current.degree = line;
      if (hasDate) {
        const dateMatch = line.match(DATE_RANGE_REGEX);
        if (dateMatch) {
          current.startDate = dateMatch[1];
          current.endDate = dateMatch[2];
        }
      }
      continue;
    }

    if (line.length > 0 && line.length < 150) {
      flushCurrent();
      current = { institution: line, degree: '', field: '', startDate: '', endDate: '', description: '' };
    }
  }

  flushCurrent();
  return educations;
}

function extractSkills(text: string, sections: Record<string, number[]>): Skill[] {
  if (!sections.skills || sections.skills.length === 0) return [];

  const start = sections.skills[0] + 1;
  const nextSection = Object.entries(sections)
    .filter(([key]) => key !== 'skills')
    .flatMap(([, positions]) => positions)
    .filter((pos) => pos > start)
    .sort((a, b) => a - b)[0];

  const end = nextSection ?? text.split(/\r?\n/).length;
  const lines = text.split(/\r?\n/).slice(start, end).map((l) => l.trim()).filter((l) => l.length > 0);

  const skillText = lines.join(' ');
  const rawSkills = skillText
    .split(/[,•●◦▪▸\-\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length < 50);

  const uniqueSkills = Array.from(new Set(rawSkills)).slice(0, 50);

  return uniqueSkills.map((name) => ({
    id: generateId('skill'),
    name,
    level: 3,
  }));
}

function extractProjects(text: string, sections: Record<string, number[]>): Project[] {
  if (!sections.projects || sections.projects.length === 0) return [];

  const start = sections.projects[0] + 1;
  const nextSection = Object.entries(sections)
    .filter(([key]) => key !== 'projects')
    .flatMap(([, positions]) => positions)
    .filter((pos) => pos > start)
    .sort((a, b) => a - b)[0];

  const end = nextSection ?? text.split(/\r?\n/).length;
  const lines = text.split(/\r?\n/).slice(start, end).map((l) => l.trim()).filter((l) => l.length > 0);

  const projects: Project[] = [];
  let current: Partial<Project> | null = null;
  let bulletBuffer: string[] = [];

   const flushCurrent = () => {
     if (!current) return;
     if (current.name || current.description) {
       projects.push({
         id: generateId('proj'),
         name: current.name || 'Project',
         description: bulletBuffer.length > 0 ? bulletBuffer : (current.description?.length ? current.description : []),
         technologies: current.technologies || [],
         url: current.url || '',
       });
     }
     current = null;
     bulletBuffer = [];
   };

  for (const line of lines) {
    const isBullet = BULLET_PREFIXES.some((p) => line.startsWith(p));
    if (isBullet) {
      const bulletText = line.replace(/^[•●◦▪▸\-\*\→]\s*/, '').trim();
      if (bulletText) bulletBuffer.push(bulletText);
      continue;
    }

    if (line.length > 0 && line.length < 100) {
      flushCurrent();
      current = { name: line, description: [], technologies: [], url: '' };
    }
  }

  flushCurrent();
  return projects;
}

function extractCertifications(text: string, sections: Record<string, number[]>): Certification[] {
  if (!sections.certifications || sections.certifications.length === 0) return [];

  const start = sections.certifications[0] + 1;
  const nextSection = Object.entries(sections)
    .filter(([key]) => key !== 'certifications')
    .flatMap(([, positions]) => positions)
    .filter((pos) => pos > start)
    .sort((a, b) => a - b)[0];

  const end = nextSection ?? text.split(/\r?\n/).length;
  const lines = text.split(/\r?\n/).slice(start, end).map((l) => l.trim()).filter((l) => l.length > 0);

  const certifications: Certification[] = [];
  for (const line of lines) {
    if (line.length > 0 && line.length < 200) {
      certifications.push({
        id: generateId('cert'),
        name: line,
        issuer: '',
        date: '',
      });
    }
  }

  return certifications;
}

function extractLanguages(text: string, sections: Record<string, number[]>): Language[] {
  if (!sections.languages || sections.languages.length === 0) return [];

  const start = sections.languages[0] + 1;
  const nextSection = Object.entries(sections)
    .filter(([key]) => key !== 'languages')
    .flatMap(([, positions]) => positions)
    .filter((pos) => pos > start)
    .sort((a, b) => a - b)[0];

  const end = nextSection ?? text.split(/\r?\n/).length;
  const lines = text.split(/\r?\n/).slice(start, end).map((l) => l.trim()).filter((l) => l.length > 0);

  const languages: Language[] = [];
  for (const line of lines) {
    if (line.length > 0 && line.length < 100) {
      const parts = line.split(/[—–\-]/).map((p) => p.trim());
      languages.push({
        id: generateId('lang'),
        name: parts[0] || line,
        proficiency: parts[1] || 'Basic',
      });
    }
  }

  return languages;
}

export function parseResumeText(text: string): { resume: ResumeData; warnings: ImportWarning[] } {
  const warnings: ImportWarning[] = [];
  const sections = detectSections(text);

  const name = extractName(text);
  const email = extractEmail(text);
  const phone = extractPhone(text);
  const linkedin = extractLinkedIn(text);
  const github = extractGitHub(text);
  const website = extractWebsite(text);
  const location = extractLocation(text);
  const jobTitle = extractJobTitle(text, name);
  const summary = extractSummary(text, sections);

  if (!name) warnings.push({ field: 'personalInfo', message: 'Name could not be confidently identified.' });
  if (!email) warnings.push({ field: 'personalInfo', message: 'Email address not detected.' });
  if (!phone) warnings.push({ field: 'personalInfo', message: 'Phone number not detected.' });

  const personalInfo: PersonalInfo = {
    fullName: name || 'Imported Candidate',
    jobTitle: jobTitle || '',
    email: email || '',
    phone: phone || '',
    location: location || '',
    linkedin: linkedin || '',
    github: github || '',
    website: website || '',
  };

  const experience = extractExperience(text, sections);
  if (experience.length === 0) warnings.push({ field: 'experience', message: 'No experience entries were detected.' });

  const education = extractEducation(text, sections);
  if (education.length === 0) warnings.push({ field: 'education', message: 'No education entries were detected.' });

  const skills = extractSkills(text, sections);
  if (skills.length === 0) warnings.push({ field: 'skills', message: 'No skills were detected.' });

  const projects = extractProjects(text, sections);
  const certifications = extractCertifications(text, sections);
  const languages = extractLanguages(text, sections);

  const resume: ResumeData = {
    id: generateId('resume'),
    personalInfo,
    summary: summary || '',
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
    customSections: [],
    blocks: createEmptyBlocks(),
    sections: DEFAULT_SECTIONS,
    templateId: 'neon-pro',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return { resume, warnings };
}
