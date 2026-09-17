import React, { memo } from 'react';
import { ResumeData } from '../../types';
import { getTemplateById } from '../../data/templates/templateRegistry';

interface Props {
  resume: ResumeData;
  accentColor?: string;
}

const ThumbnailText: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{ display: 'inline-block', width: '100%', height: 7, borderRadius: 3, background: 'currentColor', ...style }}>{children}</span>
);

const ResumeThumbnail: React.FC<Props> = ({ resume, accentColor }) => {
  const template = getTemplateById(resume.templateId);
  const color = accentColor || template?.accentColor || '#DFFF00';
  const templateId = resume.templateId;
  const personalInfo = resume.personalInfo || {};
  const fullName = personalInfo.fullName || 'Your Name';
  const jobTitle = personalInfo.jobTitle || '';
  const summary = resume.summary || '';
  const experience = (resume.experience || []).slice(0, 2);
  const education = (resume.education || []).slice(0, 2);
  const skills = (resume.skills || []).slice(0, 6);
  const isTwoColumn = templateId === 'european-professional';

  const sidebarContent = isTwoColumn && (
    <div style={{ flex: '0 0 32%', padding: '6px 6px 0 0', borderRight: `1px solid ${color}33` }}>
      {fullName && (
        <div style={{ fontSize: 7, fontWeight: 800, color, marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fullName}</div>
      )}
      {jobTitle && <div style={{ fontSize: 5, color: '#64748b', marginBottom: 4 }}>{jobTitle}</div>}
      {experience.slice(0, 1).map((item, idx) => (
        <div key={idx} style={{ marginBottom: 3 }}>
          <div style={{ fontSize: 6, fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.position || ''}</div>
          <div style={{ fontSize: 5, color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.company || ''}</div>
        </div>
      ))}
    </div>
  );

  const mainContent = (
    <div style={{ flex: 1, padding: '6px 0 0 6px' }}>
      {jobTitle && !isTwoColumn && (
        <div style={{ fontSize: 5, color: '#64748b', marginBottom: 3, textAlign: 'center' }}>{jobTitle}</div>
      )}
      {summary && (
        <div style={{ marginBottom: 4 }}>
          <div style={{ fontSize: 5, fontWeight: 700, color, marginBottom: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>Summary</div>
          <div style={{ fontSize: 5, color: '#334155', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{summary}</div>
        </div>
      )}
      {experience.length > 0 && (
        <div style={{ marginBottom: 4 }}>
          <div style={{ fontSize: 5, fontWeight: 700, color, marginBottom: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>Experience</div>
          {experience.map((item, idx) => (
            <div key={idx} style={{ marginBottom: 2 }}>
              <div style={{ fontSize: 5, fontWeight: 700, color: '#0f172a' }}>{item.position || ''}</div>
              <div style={{ fontSize: 5, color: '#64748b' }}>{item.company || ''}{item.location ? ` · ${item.location}` : ''}</div>
            </div>
          ))}
        </div>
      )}
      {education.length > 0 && (
        <div style={{ marginBottom: 4 }}>
          <div style={{ fontSize: 5, fontWeight: 700, color, marginBottom: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>Education</div>
          {education.map((item, idx) => (
            <div key={idx} style={{ marginBottom: 2 }}>
              <div style={{ fontSize: 5, fontWeight: 700, color: '#0f172a' }}>{item.degree || ''}</div>
              <div style={{ fontSize: 5, color: '#64748b' }}>{item.institution || ''}</div>
            </div>
          ))}
        </div>
      )}
      {skills.length > 0 && (
        <div>
          <div style={{ fontSize: 5, fontWeight: 700, color, marginBottom: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>Skills</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {skills.map((skill, idx) => (
              <span key={idx} style={{ fontSize: 5, padding: '1px 3px', borderRadius: 2, background: `${color}18`, color }}>{skill.name}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="resume-thumbnail" style={{ borderTop: `3px solid ${color}` }}>
      <div className="resume-thumbnail-preview">
        <div style={{ display: 'flex', background: '#fff', height: '100%', fontSize: 5, fontFamily: 'Poppins, Arial, sans-serif' }}>
          {sidebarContent}
          {mainContent}
        </div>
      </div>
    </div>
  );
};

export default memo(ResumeThumbnail);
