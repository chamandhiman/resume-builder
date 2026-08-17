import React from 'react';
import { ResumeData } from '../../types';
import { useResume } from '../../hooks/useResume';
import EditableText from '../common/EditableText';
import { SkillDots } from './EditableHelpers';

interface Props {
  resume: ResumeData;
}

const NeonProTemplate: React.FC<Props> = ({ resume }) => {
  const { updatePersonalInfo, updateSummary, updateExperience, updateEducation, updateLanguage, updateCertification, updateSkill, updateProject, deleteExperience, deleteEducation, deleteLanguage, deleteCertification, deleteSkill, deleteProject, addExperience, addEducation, addLanguage, addCertification, addSkill } = useResume();
  const info = resume.personalInfo;
  const initials = info.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div style={{ fontFamily: "'Poppins', 'Inter', sans-serif", background: '#fff', minHeight: '1123px', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ background: '#0F0F0F', padding: '32px 36px 28px', display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
        <div style={{ width: '88px', height: '88px', borderRadius: '50%', background: 'linear-gradient(135deg, #E8FF5A, #B8E000)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: '800', color: '#0F0F0F', flexShrink: 0, border: '3px solid #E8FF5A' }}>
          {initials}
        </div>
        <div style={{ flex: 1 }}>
          <EditableText value={info.fullName} onChange={(v) => updatePersonalInfo({ fullName: v })} tag="span" style={{ fontSize: '32px', fontWeight: '800', color: '#E8FF5A', lineHeight: 1.1, display: 'block' }} />
          <EditableText value={info.jobTitle} onChange={(v) => updatePersonalInfo({ jobTitle: v })} tag="span" style={{ fontSize: '15px', fontWeight: '400', color: '#A0A0A0', marginTop: '4px', display: 'block' }} />
          <EditableText value={resume.summary} onChange={(v) => updateSummary(v)} tag="span" style={{ fontSize: '12px', color: '#C0C0C0', lineHeight: '1.6', marginTop: '10px', display: 'block', maxWidth: '480px' }} />
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '12px' }}>
            {[
              { label: '📞', val: info.phone, field: 'phone' as const },
              { label: '✉️', val: info.email, field: 'email' as const },
              { label: '📍', val: info.location, field: 'location' as const },
              { label: '💼', val: info.linkedin ?? '', field: 'linkedin' as const },
              { label: '🐙', val: info.github ?? '', field: 'github' as const },
            ].map((c) => (
              <span key={c.field} style={{ fontSize: '11px', color: '#888', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {c.label} <EditableText value={c.val} onChange={(v) => updatePersonalInfo({ [c.field]: v })} tag="span" style={{ color: '#888', fontSize: '11px' }} />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', flex: 1 }}>
        {/* Left Column */}
        <div style={{ background: '#F9F9F9', padding: '24px 20px', borderRight: '1px solid #E8E8E8' }}>
          {/* Skills */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '2px', color: '#E8FF5A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#E8FF5A', flexShrink: 0 }} /> Skills
              <button onClick={addSkill} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#E8FF5A', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
            </div>
            {resume.skills.map((skill, i) => (
              <div key={skill.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', position: 'relative' }}>
                <EditableText value={skill.name} onChange={(v) => updateSkill(skill.id, { name: v })} tag="span" style={{ fontSize: '12px', color: '#333', fontWeight: '500' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <SkillDots level={skill.level ?? 0} color="#E8FF5A" />
                  <button onClick={() => deleteSkill(skill.id)} style={{ background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
                </div>
              </div>
            ))}
          </div>

          {/* Education */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '2px', color: '#E8FF5A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#E8FF5A', flexShrink: 0 }} /> Education
              <button onClick={addEducation} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#E8FF5A', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
            </div>
            {resume.education.map((edu) => (
              <div key={edu.id} style={{ marginBottom: '14px', position: 'relative' }}>
                <EditableText value={edu.degree} onChange={(v) => updateEducation(edu.id, { degree: v })} tag="div" style={{ fontSize: '12px', fontWeight: '700', color: '#111' }} />
                <EditableText value={edu.institution} onChange={(v) => updateEducation(edu.id, { institution: v })} tag="div" style={{ fontSize: '11px', color: '#555', marginTop: '2px' }} />
                <div style={{ fontSize: '10px', color: '#888', marginTop: '2px' }}>
                  {edu.startDate} – {edu.endDate}{edu.field ? ` | ${edu.field}` : ''}
                </div>
                <button onClick={() => deleteEducation(edu.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
              </div>
            ))}
          </div>

          {/* Languages */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '2px', color: '#E8FF5A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#E8FF5A', flexShrink: 0 }} /> Languages
              <button onClick={addLanguage} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#E8FF5A', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
            </div>
            {resume.languages.map((lang) => (
              <div key={lang.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#333', marginBottom: '6px', position: 'relative' }}>
                <EditableText value={lang.name} onChange={(v) => updateLanguage(lang.id, { name: v })} tag="span" style={{ fontSize: '12px', color: '#333' }} />
                <EditableText value={lang.proficiency ?? ''} onChange={(v) => updateLanguage(lang.id, { proficiency: v })} tag="span" style={{ fontSize: '11px', color: '#888' }} />
                <button onClick={() => deleteLanguage(lang.id)} style={{ position: 'absolute', right: '-8px', background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
              </div>
            ))}
          </div>

          {/* Certifications */}
          <div>
            <div style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '2px', color: '#E8FF5A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#E8FF5A', flexShrink: 0 }} /> Certifications
              <button onClick={addCertification} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#E8FF5A', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
            </div>
            {resume.certifications.map((cert) => (
              <div key={cert.id} style={{ marginBottom: '8px', position: 'relative' }}>
                <EditableText value={cert.name} onChange={(v) => updateCertification(cert.id, { name: v })} tag="div" style={{ fontSize: '11.5px', color: '#333' }} />
                <div style={{ fontSize: '10px', color: '#888' }}>
                  <EditableText value={cert.issuer ?? ''} onChange={(v) => updateCertification(cert.id, { issuer: v })} tag="span" style={{ fontSize: '10px', color: '#888' }} /> · {cert.date}
                </div>
                <button onClick={() => deleteCertification(cert.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div style={{ padding: '24px 24px' }}>
          {/* Experience */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '2px', color: '#E8FF5A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#E8FF5A', flexShrink: 0 }} /> Experience
              <button onClick={addExperience} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: '#E8FF5A', cursor: 'pointer', fontSize: '16px', lineHeight: 1 }}>+</button>
            </div>
            {resume.experience.map((exp) => (
              <div key={exp.id} style={{ marginBottom: '18px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <EditableText value={exp.position} onChange={(v) => updateExperience(exp.id, { position: v })} tag="div" style={{ fontSize: '13px', fontWeight: '700', color: '#111' }} />
                  <span style={{ fontSize: '10px', color: '#E8FF5A', fontWeight: '600', marginTop: '2px' }}>{exp.startDate} – {exp.endDate}</span>
                </div>
                <EditableText value={exp.company} onChange={(v) => updateExperience(exp.id, { company: v })} tag="div" style={{ fontSize: '12px', color: '#555', marginTop: '1px' }} />
                <ul style={{ listStyle: 'disc', paddingLeft: '16px', marginTop: '6px' }}>
                  {exp.description.map((bullet, bi) => (
                    <li key={bi} style={{ fontSize: '11.5px', color: '#444', lineHeight: '1.6', paddingLeft: '4px', position: 'relative', marginTop: '4px', display: 'block' }}>
                      <EditableText value={bullet} onChange={(v) => updateExperience(exp.id, { description: exp.description.map((b, idx) => idx === bi ? v : b) })} tag="span" style={{ fontSize: '11.5px', color: '#444', lineHeight: '1.6' }} />
                    </li>
                  ))}
                </ul>
                <button onClick={() => deleteExperience(exp.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
              </div>
            ))}
          </div>

          {/* Projects */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '2px', color: '#E8FF5A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#E8FF5A', flexShrink: 0 }} /> Projects
            </div>
            {resume.projects.map((proj) => (
              <div key={proj.id} style={{ marginBottom: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <EditableText value={proj.name} onChange={(v) => updateProject(proj.id, { name: v })} tag="span" style={{ fontSize: '13px', fontWeight: '700', color: '#111' }} />
                  {proj.url && <span style={{ fontSize: '10px', color: '#E8FF5A' }}>{proj.url}</span>}
                </div>
                <EditableText value={proj.description} onChange={(v) => updateProject(proj.id, { description: v })} tag="p" style={{ fontSize: '11px', color: '#555', marginTop: '4px', lineHeight: 1.5 }} />
                <div style={{ fontSize: '10px', color: '#888', marginTop: '3px' }}>
                  {(proj.technologies ?? []).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NeonProTemplate;
