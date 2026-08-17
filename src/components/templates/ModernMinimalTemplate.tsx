import React from 'react';
import { ResumeData } from '../../types';
import { useResume } from '../../hooks/useResume';
import EditableText from '../common/EditableText';
import { SkillDots } from './EditableHelpers';

interface Props {
  resume: ResumeData;
}

const ModernMinimalTemplate: React.FC<Props> = ({ resume }) => {
  const { updatePersonalInfo, updateSummary, updateExperience, updateEducation, updateLanguage, updateSkill, updateProject, updateCertification, addExperience, addEducation, addLanguage, addSkill, deleteExperience, deleteEducation, deleteLanguage, deleteSkill, deleteProject, deleteCertification } = useResume();
  const info = resume.personalInfo;

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: '#fff', minHeight: '1123px', padding: '48px 52px', color: '#1a1a1a' }}>
      {/* Name block */}
      <div style={{ borderBottom: '3px solid #3B82F6', paddingBottom: '20px', marginBottom: '28px' }}>
        <EditableText value={info.fullName} onChange={(v) => updatePersonalInfo({ fullName: v })} tag="h1" style={{ fontSize: '36px', fontWeight: '300', letterSpacing: '-1px', margin: 0 }} />
        <EditableText value={info.jobTitle} onChange={(v) => updatePersonalInfo({ jobTitle: v })} tag="p" style={{ fontSize: '16px', color: '#3B82F6', fontWeight: '600', margin: '4px 0 12px' }} />
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '12px', color: '#666' }}>
          <EditableText value={info.email} onChange={(v) => updatePersonalInfo({ email: v })} tag="span" style={{ fontSize: '12px', color: '#666' }} />
          <span>·</span>
          <EditableText value={info.phone} onChange={(v) => updatePersonalInfo({ phone: v })} tag="span" style={{ fontSize: '12px', color: '#666' }} />
          <span>·</span>
          <EditableText value={info.location} onChange={(v) => updatePersonalInfo({ location: v })} tag="span" style={{ fontSize: '12px', color: '#666' }} />
          <span>·</span>
          <EditableText value={info.linkedin ?? ''} onChange={(v) => updatePersonalInfo({ linkedin: v })} tag="span" style={{ fontSize: '12px', color: '#666' }} />
        </div>
      </div>

      {/* Summary */}
      <EditableText value={resume.summary} onChange={(v) => updateSummary(v)} tag="p" style={{ fontSize: '13px', color: '#444', lineHeight: '1.7', marginBottom: '28px' }} multiline />

      {/* Two columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '36px' }}>
        {/* Left */}
        <div>
          <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Skills
            <button onClick={addSkill} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#3B82F6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
          </div>
          {resume.skills.map((skill, i) => (
            <div key={skill.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <EditableText value={skill.name} onChange={(v) => updateSkill(skill.id, { name: v })} tag="span" style={{ fontSize: '12px', color: '#333' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                <SkillDots level={skill.level ?? 0} color="#3B82F6" />
                <button onClick={() => deleteSkill(skill.id)} style={{ background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
              </div>
            </div>
          ))}

          <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginTop: '24px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Education
            <button onClick={addEducation} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#3B82F6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
          </div>
          {resume.education.map((edu) => (
            <div key={edu.id} style={{ marginBottom: '12px', position: 'relative' }}>
              <EditableText value={edu.degree} onChange={(v) => updateEducation(edu.id, { degree: v })} tag="div" style={{ fontSize: '13px', fontWeight: '600', color: '#111' }} />
              <EditableText value={edu.institution} onChange={(v) => updateEducation(edu.id, { institution: v })} tag="div" style={{ fontSize: '12px', color: '#555', marginTop: '2px' }} />
              <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>{edu.startDate} – {edu.endDate}{edu.field ? ` | ${edu.field}` : ''}</div>
              <button onClick={() => deleteEducation(edu.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
            </div>
          ))}

          <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginTop: '24px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Languages
            <button onClick={addLanguage} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#3B82F6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
          </div>
          {resume.languages.map((lang) => (
            <div key={lang.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px', position: 'relative' }}>
              <EditableText value={lang.name} onChange={(v) => updateLanguage(lang.id, { name: v })} tag="span" style={{ fontSize: '12px', color: '#333' }} />
              <EditableText value={lang.proficiency ?? ''} onChange={(v) => updateLanguage(lang.id, { proficiency: v })} tag="span" style={{ fontSize: '12px', color: '#888' }} />
              <button onClick={() => deleteLanguage(lang.id)} style={{ position: 'absolute', right: '-8px', background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
            </div>
          ))}
        </div>

        {/* Right */}
        <div>
          <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Experience
            <button onClick={addExperience} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#3B82F6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
          </div>
          {resume.experience.map((exp) => (
            <div key={exp.id} style={{ marginBottom: '18px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <EditableText value={exp.position} onChange={(v) => updateExperience(exp.id, { position: v })} tag="div" style={{ fontSize: '13px', fontWeight: '700', color: '#111' }} />
                <span style={{ fontSize: '11px', color: '#3B82F6', fontWeight: '500', whiteSpace: 'nowrap', marginLeft: '8px' }}>{exp.startDate} – {exp.endDate}</span>
              </div>
              <EditableText value={exp.company} onChange={(v) => updateExperience(exp.id, { company: v })} tag="div" style={{ fontSize: '12px', color: '#555', marginBottom: '6px' }} />
              <ul style={{ paddingLeft: '16px', margin: 0 }}>
                {exp.description.map((b, bi) => (
                  <li key={bi} style={{ fontSize: '12px', color: '#444', lineHeight: '1.6', marginBottom: '3px' }}>
                    <EditableText value={b} onChange={(v) => updateExperience(exp.id, { description: exp.description.map((item, idx) => idx === bi ? v : item) })} tag="span" style={{ fontSize: '12px', color: '#444', lineHeight: '1.6' }} />
                  </li>
                ))}
              </ul>
              <button onClick={() => deleteExperience(exp.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
            </div>
          ))}

          <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginTop: '16px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Projects
          </div>
          {resume.projects.map((proj) => (
            <div key={proj.id} style={{ marginBottom: '12px' }}>
              <EditableText value={proj.name} onChange={(v) => updateProject(proj.id, { name: v })} tag="div" style={{ fontSize: '13px', fontWeight: '700', color: '#111' }} />
              <EditableText value={proj.description} onChange={(v) => updateProject(proj.id, { description: v })} tag="p" style={{ fontSize: '11px', color: '#555', marginTop: '4px', lineHeight: 1.5 }} />
              <div style={{ fontSize: '10px', color: '#888', marginTop: '3px' }}>
                {(proj.technologies ?? []).join(' · ')}
              </div>
            </div>
          ))}

          <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginTop: '16px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Certifications
          </div>
          {resume.certifications.map((cert) => (
            <div key={cert.id} style={{ fontSize: '12px', color: '#333', marginBottom: '5px' }}>
              <EditableText value={cert.name} onChange={(v) => updateCertification(cert.id, { name: v })} tag="span" style={{ fontSize: '12px', color: '#333' }} /> <span style={{ color: '#888' }}>— {cert.issuer}, {cert.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModernMinimalTemplate;
