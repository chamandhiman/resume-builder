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

export interface ProfileWidgetData {
  fullName: string;
  jobTitle: string;
}

export interface ContactWidgetData {
  email: string;
  phone: string;
  location: string;
  linkedin?: string;
  github?: string;
  website?: string;
}

export interface ProfileImageWidgetData {
  photo: string;
}

export interface SocialLinksWidgetData {
  items: SocialLinkItem[];
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  value: string;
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
  description: string[];
  technologies?: string[];
  url?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer?: string;
  date?: string;
  url?: string;
  credentialId?: string;
}

export interface Language {
  id: string;
  name: string;
  proficiency?: string;
}

export type ResumeBlockType =
  | 'heading'
  | 'paragraph'
  | 'bullet-list'
  | 'numbered-list'
  | 'divider'
  | 'spacer'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages'
  | 'custom-section'
  | 'personal-info'
  | 'profile'
  | 'contact'
  | 'profile-image'
  | 'social-links'
  | 'table'
  | 'summary';

export interface ResumeBlock {
  id: string;
  type: ResumeBlockType;
  content: unknown;
  title?: string;
  visible?: boolean;
  style?: Record<string, string | number>;
  layout?: {
    column: 'left' | 'right';
  };
  variant?: string;
}

export interface CustomSectionItem {
  id: string;
  content: string;
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export type ResumeSectionType =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'languages';

export interface ResumeSection {
  id: string;
  type: ResumeSectionType;
  title: string;
  visible: boolean;
  order: number;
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
  customSections: CustomSection[];
  blocks: ResumeBlock[];
  sections: ResumeSection[];
  createdAt: string;
  updatedAt: string;
}

export type TemplateComponent = React.FC<{ resume: ResumeData }>;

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

export interface CoverLetter {
  id: string;
  title: string;
  recipientName: string;
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  opening: string;
  body: string;
  closing: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  resumeId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobApplication {
  id: string;
  companyName: string;
  jobTitle: string;
  location: string;
  employmentType: string;
  jobUrl: string;
  salary?: string;
  status: 'saved' | 'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'withdrawn';
  appliedDate?: string;
  interviewDate?: string;
  followUpDate?: string;
  contactName?: string;
  contactEmail?: string;
  notes?: string;
  resumeId?: string;
  coverLetterId?: string;
  createdAt: string;
  updatedAt: string;
}
