import React from 'react';
import { ResumeData } from '../../types';
import { getFontCss } from '../../config/fonts';
import { getTemplateById, getFreeTemplates } from '../../data/templates/templateRegistry';
import { EditorProvider } from '../../context/EditorContext';

interface TemplateRendererProps {
  templateId?: string;
  resume: ResumeData;
}

const TemplateRenderer: React.FC<TemplateRendererProps> = ({ templateId, resume }) => {
  const resolvedTemplateId = templateId || resume.templateId;
  const template = getTemplateById(resolvedTemplateId ?? '');

  if (!template) {
    const fallbackTemplate = getFreeTemplates()[0];
    if (fallbackTemplate) {
      const FallbackComponent = fallbackTemplate.component;
      return (
        <EditorProvider key={fallbackTemplate.id}>
          <FallbackComponent resume={resume} />
        </EditorProvider>
      );
    }

    return (
      <div style={{
        minHeight: '1123px',
        background: '#ffffff',
        padding: '40px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        color: '#475569',
        fontFamily: getFontCss('inter'),
      }}>
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8, color: '#1e293b' }}>Template unavailable</div>
        <div style={{ fontSize: 13, textAlign: 'center', maxWidth: 320 }}>The selected template is not currently available in the template library.</div>
      </div>
    );
  }

  const TemplateComponent = template.component;
  return (
    <EditorProvider key={resolvedTemplateId}>
      <TemplateComponent resume={resume} />
    </EditorProvider>
  );
};

export default TemplateRenderer;
