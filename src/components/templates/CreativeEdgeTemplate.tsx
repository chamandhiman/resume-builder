import React from 'react';
import { ResumeData } from '../../types';
import { useResume } from '../../hooks/useResume';
import EditableText from '../common/EditableText';
import { SkillDots } from './EditableHelpers';

interface Props {
  resume: ResumeData;
}

const CreativeEdgeTemplate: React.FC<Props> = ({ resume }) => {
  const {
    updatePersonalInfo, updateSummary, updateExperience, updateEducation, updateSkill,
    updateLanguage, updateCertification, updateProject,
    addExperience, addEducation, addSkill, addLanguage, addCertification, addProject,
    deleteExperience, deleteEducation, deleteSkill, deleteLanguage, deleteCertification, deleteProject,
  } = useResume();
  const info = resume.personalInfo;

  return (
    <div style={{ padding: 24, minHeight: '1123px', fontFamily: "'Poppins', 'Inter', sans-serif", background: '#fff' }}>
      {/* Header with gradient accent */}
      <div style={{ background: 'linear-gradient(135deg, #EC4899, #8B5CF6)', padding: '20px 24px', color: '#fff', margin: '-24px -24px 20px' }}>
        <EditableText value={info.fullName} onChange={(v) => updatePersonalInfo({ fullName: v })} tag="h2" style={{ fontSize: '24px', fontWeight: '800', color: '#fff' }} />
        <EditableText value={info.jobTitle} onChange={(v) => updatePersonalInfo({ jobTitle: v })} tag="div" style={{ fontSize: '14px', color: 'rgba(255,255,255,0.85)', marginTop: '4px' }} />
        <div style={{ display: 'flex', gap: 16, marginTop: 10, flexWrap: 'wrap', fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}>
          <EditableText value={info.email} onChange={(v) => updatePersonalInfo({ email: v })} tag="span" style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)' }} />
          <EditableText value={info.phone} onChange={(v) => updatePersonalInfo({ phone: v })} tag="span" style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)' }} />
          <EditableText value={info.location} onChange={(v) => updatePersonalInfo({ location: v })} tag="span" style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)' }} />
        </div>
      </div>

      {/* Summary */}
      <section style={{ marginBottom: 20 }}>
        <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: '#EC4899', marginBottom: '8px' }}>Summary</h4>
        <EditableText value={resume.summary} onChange={(v) => updateSummary(v)} tag="div" style={{ fontSize: '13px', color: '#444', lineHeight: 1.7 }} multiline />
      </section>

      {/* Experience */}
      <section style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: '#8B5CF6' }}>Experience</h4>
          <button onClick={addExperience} style={{ background: 'transparent', border: 'none', color: '#8B5CF6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
        </div>
        {resume.experience.map((exp) => (
          <div key={exp.id} style={{ marginBottom: 16, position: 'relative', paddingLeft: 12, borderLeft: '2px solid #EC4899' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <EditableText value={exp.position} onChange={(v) => updateExperience(exp.id, { position: v })} tag="div" style={{ fontSize: '15px', fontWeight: '700', color: '#111' }} />
                <EditableText value={exp.company} onChange={(v) => updateExperience(exp.id, { company: v })} tag="div" style={{ fontSize: '13px', color: '#666' }} />
              </div>
              <span style={{ fontSize: '12px', color: '#888', whiteSpace: 'nowrap' }}>{exp.startDate} – {exp.endDate}</span>
            </div>
            <ul style={{ paddingLeft: '18px', marginTop: '6px' }}>
              {exp.description.map((b, bi) => <li key={bi} style={{ fontSize: '13px', color: '#444', lineHeight: 1.6, marginBottom: '3px' }}>
                <EditableText value={b} onChange={(v) => updateExperience(exp.id, { description: exp.description.map((item, idx) => idx === bi ? v : item) })} tag="span" style={{ fontSize: '13px', color: '#444', lineHeight: 1.6 }} />
              </li>)}
            </ul>
            <button onClick={() => deleteExperience(exp.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
      </section>

      {/* Education */}
      <section style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: '#8B5CF6' }}>Education</h4>
          <button onClick={addEducation} style={{ background: 'transparent', border: 'none', color: '#8B5CF6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
        </div>
        {resume.education.map((edu) => (
          <div key={edu.id} style={{ marginBottom: 10, position: 'relative' }}>
            <EditableText value={edu.degree} onChange={(v) => updateEducation(edu.id, { degree: v })} tag="div" style={{ fontSize: '14px', fontWeight: '700', color: '#111' }} />
            <EditableText value={edu.institution} onChange={(v) => updateEducation(edu.id, { institution: v })} tag="div" style={{ fontSize: '13px', color: '#666' }} />
            <div style={{ fontSize: '12px', color: '#888' }}>{edu.startDate} – {edu.endDate}</div>
            <button onClick={() => deleteEducation(edu.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
      </section>

      {/* Skills */}
      <section style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: '#8B5CF6' }}>Skills</h4>
          <button onClick={addSkill} style={{ background: 'transparent', border: 'none', color: '#8B5CF6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {resume.skills.map((skill) => (
            <span key={skill.id} style={{ fontSize: '12px', color: '#333', background: '#f3f4f6', padding: '3px 10px', borderRadius: '12px', position: 'relative' }}>
              {skill.name}
              <button onClick={() => deleteSkill(skill.id)} style={{ marginLeft: '4px', background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: '12px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
            </span>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: '#8B5CF6' }}>Projects</h4>
          <button onClick={addProject} style={{ background: 'transparent', border: 'none', color: '#8B5CF6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
        </div>
        {resume.projects.map((proj) => (
          <div key={proj.id} style={{ marginBottom: 10, position: 'relative' }}>
            <EditableText value={proj.name} onChange={(v) => updateProject(proj.id, { name: v })} tag="div" style={{ fontSize: '14px', fontWeight: '700', color: '#111' }} />
            <EditableText value={proj.description} onChange={(v) => updateProject(proj.id, { description: v })} tag="div" style={{ fontSize: '12px', color: '#555', marginTop: '2px' }} />
            <button onClick={() => deleteProject(proj.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
      </section>

      {/* Certifications */}
      <section style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: '#8B5CF6' }}>Certifications</h4>
          <button onClick={addCertification} style={{ background: 'transparent', border: 'none', color: '#8B5CF6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
        </div>
        {resume.certifications.map((cert) => (
          <div key={cert.id} style={{ marginBottom: 6, position: 'relative' }}>
            <EditableText value={cert.name} onChange={(v) => updateCertification(cert.id, { name: v })} tag="div" style={{ fontSize: '13px', color: '#333' }} />
            <span style={{ fontSize: '12px', color: '#888' }}>{cert.issuer}{cert.date ? `, ${cert.date}` : ''}</span>
            <button onClick={() => deleteCertification(cert.id)} style={{ position: 'absolute', right: 0, top: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
      </section>

      {/* Languages */}
      <section style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
          <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', color: '#8B5CF6' }}>Languages</h4>
          <button onClick={addLanguage} style={{ background: 'transparent', border: 'none', color: '#8B5CF6', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
        </div>
        {resume.languages.map((lang) => (
          <div key={lang.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: 6, position: 'relative' }}>
            <EditableText value={lang.name} onChange={(v) => updateLanguage(lang.id, { name: v })} tag="span" style={{ fontSize: '12px', color: '#333' }} />
            <EditableText value={lang.proficiency ?? ''} onChange={(v) => updateLanguage(lang.id, { proficiency: v })} tag="span" style={{ fontSize: '12px', color: '#888' }} />
            <button onClick={() => deleteLanguage(lang.id)} style={{ position: 'absolute', right: '-8px', background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
      </section>
    </div>
  );
};

export default CreativeEdgeTemplate;
