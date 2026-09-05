import EuropeanProfessionalTemplate from '../../components/templates/EuropeanProfessionalTemplate';
import { ResumeData, Template, TemplateIndustry } from '../../types';
import { createEuropeanProfessionalResume } from './europeanProfessional';
import resumeSample from '../../assets/images/resume-sample.png';

export interface TemplateRegistryEntry extends Template {
  industries: TemplateIndustry[];
  description: string;
  createTemplate: () => ResumeData;
}

export const templateRegistry: TemplateRegistryEntry[] = Object.freeze([{
  id: 'european-professional',
  name: 'European Professional',
  category: 'Professional',
  isPremium: false,
  description: 'Professional two-column resume with a light blue sidebar and structured content.',
  tags: ['professional', 'two-column', 'european', 'ats-friendly'],
  accentColor: '#1675c1',
  preview: resumeSample,
  industries: ['Technology', 'Software Engineering', 'Business'],
  component: EuropeanProfessionalTemplate,
  createTemplate: createEuropeanProfessionalResume,
}]) as unknown as TemplateRegistryEntry[];

export const templateCategories = ['All', 'Professional'] as const;

export const templateIndustries: TemplateIndustry[] = ['Technology', 'Software Engineering', 'Business'];

export function getTemplateById(id: string): TemplateRegistryEntry | undefined {
  return templateRegistry.find((template) => template.id === id);
}

export function getTemplatesByCategory(category: string): TemplateRegistryEntry[] {
  if (category === 'All') return templateRegistry;
  return templateRegistry.filter((template) => template.category === category || template.tags.includes(category.toLowerCase()));
}

export function getTemplatesByIndustry(industry: string): TemplateRegistryEntry[] {
  return templateRegistry.filter((template) => template.industries.includes(industry as TemplateIndustry));
}

export function getFreeTemplates(): TemplateRegistryEntry[] {
  return templateRegistry.filter((template) => !template.isPremium);
}

export function getPremiumTemplates(): TemplateRegistryEntry[] {
  return templateRegistry.filter((template) => template.isPremium);
}

export function searchTemplates(query: string): TemplateRegistryEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return templateRegistry;
  return templateRegistry.filter((template) => {
    return (
      template.name.toLowerCase().includes(q) ||
      template.category.toLowerCase().includes(q) ||
      template.description.toLowerCase().includes(q) ||
      template.tags.some((tag) => tag.toLowerCase().includes(q)) ||
      template.industries.some((industry) => industry.toLowerCase().includes(q))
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
  return templateCategories.filter((category) => category !== 'All').map((category) => {
    const previewTemplates = getTemplatesByCategory(category);
    return {
      name: category,
      description: `${category} resume templates`,
      templateCount: previewTemplates.length,
      previewTemplates,
    };
  });
}
