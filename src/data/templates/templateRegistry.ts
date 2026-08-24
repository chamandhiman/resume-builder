import { Template, TemplateIndustry } from '../../types';
import NeonProTemplate from '../../components/templates/NeonProTemplate';
import ModernMinimalTemplate from '../../components/templates/ModernMinimalTemplate';
import ClassicCleanTemplate from '../../components/templates/ClassicCleanTemplate';
import ProfessionalTemplate from '../../components/templates/ProfessionalTemplate';
import ExecutiveEliteTemplate from '../../components/templates/ExecutiveEliteTemplate';
import CreativeEdgeTemplate from '../../components/templates/CreativeEdgeTemplate';
import TechProfessionalTemplate from '../../components/templates/TechProfessionalTemplate';
import ModernExecutiveTemplate from '../../components/templates/ModernExecutiveTemplate';

export interface TemplateRegistryEntry extends Template {
  industries: TemplateIndustry[];
}

export const templateRegistry: TemplateRegistryEntry[] = [
  {
    id: 'neon-pro',
    name: 'Neon Pro',
    category: 'Modern',
    isPremium: false,
    price: 0,
    description: 'Modern two-column resume designed for technology and creative professionals.',
    tags: ['modern', 'developer', 'technology', 'ux-ui'],
    accentColor: '#E8FF5A',
    industries: ['Technology', 'Software Engineering', 'UX/UI'],
    component: NeonProTemplate,
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    category: 'Minimal',
    isPremium: false,
    price: 0,
    description: 'Clean typography and generous whitespace for a sophisticated professional resume.',
    tags: ['minimal', 'ats-friendly', 'professional', 'clean'],
    accentColor: '#3B82F6',
    industries: ['Technology', 'Marketing', 'Finance', 'Education'],
    component: ModernMinimalTemplate,
  },
  {
    id: 'classic-clean',
    name: 'Classic Clean',
    category: 'Professional',
    isPremium: false,
    price: 0,
    description: 'Timeless design trusted by hiring managers worldwide.',
    tags: ['classic', 'professional', 'ats-friendly', 'management'],
    accentColor: '#1F2937',
    industries: ['Management', 'Finance', 'Legal', 'Education', 'Healthcare'],
    component: ClassicCleanTemplate,
  },
  {
    id: 'professional',
    name: 'Professional',
    category: 'Professional',
    isPremium: false,
    price: 0,
    description: 'Two-column layout with sidebar for skills. Great for senior roles.',
    tags: ['professional', 'executive', 'management', 'finance'],
    accentColor: '#6366F1',
    industries: ['Management', 'Finance', 'Sales', 'Engineering'],
    component: ProfessionalTemplate,
  },
  {
    id: 'executive-elite',
    name: 'Executive Elite',
    category: 'Executive',
    isPremium: true,
    price: 5,
    description: 'Sophisticated executive layout with gold accents for leadership and senior management roles.',
    tags: ['executive', 'leadership', 'management', 'professional'],
    accentColor: '#D97706',
    industries: ['Management', 'Finance', 'Legal', 'Business'],
    component: ExecutiveEliteTemplate,
  },
  {
    id: 'creative-edge',
    name: 'Creative Edge',
    category: 'Creative',
    isPremium: true,
    price: 5,
    description: 'Bold creative layout with gradient accents for standout candidates.',
    tags: ['creative', 'ux-ui', 'marketing', 'design'],
    accentColor: '#EC4899',
    industries: ['UX/UI', 'Marketing', 'Design', 'Technology'],
    component: CreativeEdgeTemplate,
  },
  {
    id: 'tech-professional',
    name: 'Tech Professional',
    category: 'Technology',
    isPremium: true,
    price: 5,
    description: 'Built for engineers with a compact, code-inspired, ATS-optimized layout.',
    tags: ['technology', 'software', 'developer', 'engineering'],
    accentColor: '#10B981',
    industries: ['Technology', 'Software Engineering', 'Engineering'],
    component: TechProfessionalTemplate,
  },
  {
    id: 'modern-executive',
    name: 'Modern Executive',
    category: 'Executive',
    isPremium: true,
    price: 5,
    description: 'Contemporary executive style with bold section headers and refined typography.',
    tags: ['executive', 'modern', 'management', 'sales'],
    accentColor: '#8B5CF6',
    industries: ['Management', 'Sales', 'Business', 'Finance'],
    component: ModernExecutiveTemplate,
  },
];

export const templateCategories = [
  'All',
  'Modern',
  'Minimal',
  'Professional',
  'Executive',
  'Creative',
  'ATS Friendly',
  'Technology',
  'UX/UI',
  'Software Engineering',
  'Marketing',
  'Finance',
  'Healthcare',
  'Education',
  'Engineering',
  'Sales',
  'Management',
  'Legal',
  'Hospitality',
] as const;

export const templateIndustries = [
  'Technology',
  'Software Engineering',
  'UX/UI',
  'Marketing',
  'Finance',
  'Healthcare',
  'Education',
  'Engineering',
  'Sales',
  'Management',
  'Legal',
  'Hospitality',
] as const;

export function getTemplateById(id: string): TemplateRegistryEntry | undefined {
  return templateRegistry.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: string): TemplateRegistryEntry[] {
  if (category === 'All') return templateRegistry;
  return templateRegistry.filter((t) => t.category === category || t.tags.includes(category.toLowerCase()));
}

export function getTemplatesByIndustry(industry: string): TemplateRegistryEntry[] {
  return templateRegistry.filter((t) => t.industries.includes(industry as TemplateIndustry));
}

export function getFreeTemplates(): TemplateRegistryEntry[] {
  return templateRegistry.filter((t) => !t.isPremium);
}

export function getPremiumTemplates(): TemplateRegistryEntry[] {
  return templateRegistry.filter((t) => t.isPremium);
}

export function searchTemplates(query: string): TemplateRegistryEntry[] {
  const q = query.toLowerCase().trim();
  if (!q) return templateRegistry;
  return templateRegistry.filter((t) => {
    return (
      t.name.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.tags.some((tag) => tag.includes(q)) ||
      t.industries.some((ind) => ind.toLowerCase().includes(q))
    );
  });
}

export interface CategoryData {
  name: string;
  description: string;
  templateCount: number;
  previewTemplates: TemplateRegistryEntry[];
}

export function getCategoryData(): CategoryData[] {
  const map = new Map<string, TemplateRegistryEntry[]>();
  for (const template of templateRegistry) {
    const existing = map.get(template.category) || [];
    existing.push(template);
    map.set(template.category, existing);
  }

  return Array.from(map.entries()).map(([name, templates]) => ({
    name,
    description: templates[0].description,
    templateCount: templates.length,
    previewTemplates: templates.slice(0, 4),
  }));
}
