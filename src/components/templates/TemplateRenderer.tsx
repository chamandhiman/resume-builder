import React from 'react';
import { ResumeData } from '../../types';
import NeonProTemplate from './NeonProTemplate';
import ModernMinimalTemplate from './ModernMinimalTemplate';
import ClassicCleanTemplate from './ClassicCleanTemplate';
import ProfessionalTemplate from './ProfessionalTemplate';
import ExecutiveEliteTemplate from './ExecutiveEliteTemplate';
import CreativeEdgeTemplate from './CreativeEdgeTemplate';
import TechProfessionalTemplate from './TechProfessionalTemplate';
import ModernExecutiveTemplate from './ModernExecutiveTemplate';

interface TemplateRendererProps {
  templateId: string;
  resume: ResumeData;
}

const TemplateRenderer: React.FC<TemplateRendererProps> = ({ templateId, resume }) => {
  switch (templateId) {
    case 'neon-pro': return <NeonProTemplate resume={resume} />;
    case 'modern-minimal': return <ModernMinimalTemplate resume={resume} />;
    case 'classic-clean': return <ClassicCleanTemplate resume={resume} />;
    case 'professional': return <ProfessionalTemplate resume={resume} />;
    case 'executive-elite': return <ExecutiveEliteTemplate resume={resume} />;
    case 'creative-edge': return <CreativeEdgeTemplate resume={resume} />;
    case 'tech-professional': return <TechProfessionalTemplate resume={resume} />;
    case 'modern-executive': return <ModernExecutiveTemplate resume={resume} />;
    default: return <NeonProTemplate resume={resume} />;
  }
};

export default TemplateRenderer;
