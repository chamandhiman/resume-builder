export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  github?: string;
  website?: string;
  photo?: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string[];
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface Skill {
  id: string;
  name: string;
  level?: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies?: string[];
  url?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer?: string;
  date?: string;
  url?: string;
}

export interface Language {
  id: string;
  name: string;
  proficiency?: string;
}

export interface ResumeData {
  id: string;
  templateId: string;
  personalInfo: PersonalInfo;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  certifications: Certification[];
  languages: Language[];
  createdAt: string;
  updatedAt: string;
}

export type TemplateComponent = (props: { resume: ResumeData }) => unknown;

export type TemplateIndustry =
  | 'Technology'
  | 'Software Engineering'
  | 'UX/UI'
  | 'Marketing'
  | 'Finance'
  | 'Healthcare'
  | 'Education'
  | 'Engineering'
  | 'Sales'
  | 'Management'
  | 'Legal'
  | 'Hospitality'
  | 'Business'
  | 'Design';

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
  industries: TemplateIndustry[];
  component: TemplateComponent;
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

export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
