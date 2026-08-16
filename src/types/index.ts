export interface ContactInfo {
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website?: string;
}

export interface SkillItem {
  name: string;
  level: number; // 1-5
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  highlights?: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  url?: string;
  description: string;
  bullets: string[];
  technologies?: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: string;
}

export interface ResumeData {
  id: string;
  name: string;
  title: string;
  summary: string;
  contact: ContactInfo;
  skills: SkillItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  languages: LanguageItem[];
  photo?: string;
}

export interface Template {
  id: string;
  name: string;
  category: TemplateCategory;
  isPremium: boolean;
  price?: number;
  preview?: string;
  description: string;
  tags: string[];
  accentColor: string;
}

export type TemplateCategory =
  | 'Modern'
  | 'Minimal'
  | 'Professional'
  | 'Executive'
  | 'Creative'
  | 'ATS Friendly'
  | 'Technology'
  | 'UX/UI'
  | 'Software Engineering'
  | 'Marketing'
  | 'Finance'
  | 'Healthcare'
  | 'Education'
  | 'Engineering'
  | 'Sales'
  | 'Management'
  | 'Legal'
  | 'Hospitality';

export type ExportFormat = 'pdf' | 'docx' | 'txt' | 'html';

export interface EditorState {
  selectedTemplateId: string;
  zoom: number;
  activeSection: string | null;
  historyIndex: number;
  history: ResumeData[];
  isDirty: boolean;
}
