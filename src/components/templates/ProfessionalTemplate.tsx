import React from 'react';
import { ResumeData } from '../../types';
import { useResume } from '../../hooks/useResume';
import EditableText from '../common/EditableText';
import { SkillDots } from './EditableHelpers';

interface Props {
  resume: ResumeData;
}

const ProfessionalTemplate: React.FC<Props> = ({ resume }) => {
  const { updatePersonalInfo, updateSummary, updateExperience, updateEducation, updateSkill, updateLanguage, updateProject, updateCertification, addExperience, addEducation, addSkill, addLanguage, deleteExperience, deleteEducation, deleteSkill, deleteLanguage, deleteProject, deleteCertification } = useResume();
  const info = resume.personalInfo;
  const accent = '#6366F1';

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: '#fff', minHeight: '1123px', display: 'flex' }}>
      {/* Sidebar */}
      <div style={{ width: '220px', background: '#1E1B4B', padding: '32px 20px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: '800', color: '#fff', margin: '0 auto 12px' }}>
            {info.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <EditableText value={info.fullName} onChange={(v) => updatePersonalInfo({ fullName: v })} tag="div" style={{ fontSize: '15px', fontWeight: '700', color: '#fff', lineHeight: 1.2 }} />
          <EditableText value={info.jobTitle} onChange={(v) => updatePersonalInfo({ jobTitle: v })} tag="div" style={{ fontSize: '11px', color: '#A5B4FC', marginTop: '4px' }} />
        </div>

        <div>
          <div style={{ fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: '#A5B4FC', marginBottom: '10px' }}>Contact</div>
          {[
            { icon: '✉', val: info.email, field: 'email' as const },
            { icon: '☎', val: info.phone, field: 'phone' as const },
            { icon: '📍', val: info.location, field: 'location' as const },
            { icon: '💼', val: info.linkedin ?? '', field: 'linkedin' as const },
            { icon: '🐙', val: info.github ?? '', field: 'github' as const },
          ].map((c) => (
            <div key={c.field} style={{ fontSize: '10px', color: '#C7D2FE', marginBottom: '6px', display: 'flex', gap: '6px', wordBreak: 'break-all' }}>
              <span style={{ flexShrink: 0 }}>{c.icon}</span>
              <EditableText value={c.val} onChange={(v) => updatePersonalInfo({ [c.field]: v })} tag="span" style={{ fontSize: '10px', color: '#C7D2FE' }} />
            </div>
          ))}
        </div>

        <div>
          <div style={{ fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: '#A5B4FC', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Skills
            <button onClick={addSkill} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#A5B4FC', cursor: 'pointer', fontSize: '14px', lineHeight: 1 }}>+</button>
          </div>
          {resume.skills.map((skill) => (
            <div key={skill.id} style={{ marginBottom: '8px', position: 'relative' }}>
              <div style={{ fontSize: '11px', color: '#E0E7FF', marginBottom: '3px' }}>{skill.name}</div>
              <SkillDots level={skill.level ?? 0} color="#6366F1" />
              <button onClick={() => deleteSkill(skill.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#C7D2FE', cursor: 'pointer', fontSize: '12px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
            </div>
          ))}
        </div>

        <div>
          <div style={{ fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: '#A5B4FC', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Languages
            <button onClick={addLanguage} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#A5B4FC', cursor: 'pointer', fontSize: '14px', lineHeight: 1 }}>+</button>
          </div>
          {resume.languages.map((lang) => (
            <div key={lang.id} style={{ fontSize: '11px', color: '#C7D2FE', marginBottom: '5px', display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
              <EditableText value={lang.name} onChange={(v) => updateLanguage(lang.id, { name: v })} tag="span" style={{ fontSize: '11px', color: '#C7D2FE' }} />
              <EditableText value={lang.proficiency ?? ''} onChange={(v) => updateLanguage(lang.id, { proficiency: v })} tag="span" style={{ fontSize: '11px', color: '#A5B4FC' }} />
              <button onClick={() => deleteLanguage(lang.id)} style={{ position: 'absolute', right: '-8px', background: 'transparent', border: 'none', color: '#C7D2FE', cursor: 'pointer', fontSize: '12px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
            </div>
          ))}
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, padding: '36px 32px', overflow: 'hidden' }}>
        <EditableText value={resume.summary} onChange={(v) => updateSummary(v)} tag="p" style={{ fontSize: '12.5px', color: '#444', lineHeight: '1.7', marginBottom: '24px', borderLeft: `3px solid ${accent}`, paddingLeft: '12px' }} multiline />

        <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: accent, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          Experience
          <button onClick={addExperience} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: accent, cursor: 'pointer', fontSize: '14px', lineHeight: 1 }}>+</button>
        </div>
        {resume.experience.map((exp) => (
          <div key={exp.id} style={{ marginBottom: '16px', paddingLeft: '12px', borderLeft: '2px solid #E5E7EB', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <EditableText value={exp.position} onChange={(v) => updateExperience(exp.id, { position: v })} tag="strong" style={{ fontSize: '13px' }} />
              <span style={{ fontSize: '11px', color: accent, fontWeight: '600' }}>{exp.startDate} – {exp.endDate}</span>
            </div>
            <EditableText value={exp.company} onChange={(v) => updateExperience(exp.id, { company: v })} tag="div" style={{ fontSize: '12px', color: '#555', marginBottom: '6px' }} />
            <ul style={{ paddingLeft: '16px', margin: 0 }}>
              {exp.description.map((b, bi) => <li key={bi} style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }}>
                <EditableText value={b} onChange={(v) => updateExperience(exp.id, { description: exp.description.map((item, idx) => idx === bi ? v : item) })} tag="span" style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }} />
              </li>)}
            </ul>
            <button onClick={() => deleteExperience(exp.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}

        <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: accent, margin: '20px 0 14px' }}>Projects</div>
        {resume.projects.map((proj) => (
          <div key={proj.id} style={{ marginBottom: '12px', paddingLeft: '12px', borderLeft: '2px solid #E5E7EB' }}>
            <EditableText value={proj.name} onChange={(v) => updateProject(proj.id, { name: v })} tag="div" style={{ fontSize: '13px', fontWeight: '700', color: '#111' }} />
            <ul style={{ paddingLeft: '16px', margin: '4px 0 0' }}>
              {(proj.description ? [proj.description] : []).map((b, bi) => <li key={bi} style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }}>
                <EditableText value={b} onChange={(v) => updateProject(proj.id, { description: v })} tag="span" style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }} />
              </li>)}
            </ul>
          </div>
        ))}

        <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: accent, margin: '20px 0 14px' }}>Education</div>
        {resume.education.map((edu) => (
          <div key={edu.id} style={{ marginBottom: '10px', position: 'relative' }}>
            <EditableText value={edu.degree} onChange={(v) => updateEducation(edu.id, { degree: v })} tag="div" style={{ fontSize: '13px', fontWeight: '700', color: '#111' }} />
            <EditableText value={edu.institution} onChange={(v) => updateEducation(edu.id, { institution: v })} tag="div" style={{ fontSize: '12px', color: '#555' }} /> · {edu.startDate}–{edu.endDate}
            <button onClick={() => deleteEducation(edu.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}

        <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: accent, margin: '20px 0 10px' }}>Certifications</div>
        {resume.certifications.map((cert) => (
          <div key={cert.id} style={{ fontSize: '12px', color: '#333', marginBottom: '4px', position: 'relative' }}>
            <EditableText value={cert.name} onChange={(v) => updateCertification(cert.id, { name: v })} tag="span" style={{ fontSize: '12px', color: '#333' }} /> — {cert.issuer} ({cert.date})
            <button onClick={() => deleteCertification(cert.id)} style={{ position: 'absolute', right: 0, top: 0, background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProfessionalTemplate;
