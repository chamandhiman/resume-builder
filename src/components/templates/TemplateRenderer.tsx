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
  data: ResumeData;
  onDataChange: (updater: (prev: ResumeData) => ResumeData) => void;
}

const TemplateRenderer: React.FC<TemplateRendererProps> = ({ templateId, data, onDataChange }) => {
  const props = { data, onDataChange };

  switch (templateId) {
    case 'neon-pro': return <NeonProTemplate {...props} />;
    case 'modern-minimal': return <ModernMinimalTemplate {...props} />;
    case 'classic-clean': return <ClassicCleanTemplate {...props} />;
    case 'professional': return <ProfessionalTemplate {...props} />;
    case 'executive-elite': return <ExecutiveEliteTemplate {...props} />;
    case 'creative-edge': return <CreativeEdgeTemplate {...props} />;
    case 'tech-professional': return <TechProfessionalTemplate {...props} />;
    case 'modern-executive': return <ModernExecutiveTemplate {...props} />;
    default: return <NeonProTemplate {...props} />;
  }
};

export default TemplateRenderer;
