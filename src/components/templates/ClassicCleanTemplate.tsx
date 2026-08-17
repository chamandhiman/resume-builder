import React from 'react';
import { ResumeData } from '../../types';
import { useResume } from '../../hooks/useResume';
import EditableText from '../common/EditableText';
import { SkillDots } from './EditableHelpers';

interface Props {
  resume: ResumeData;
}

const ClassicCleanTemplate: React.FC<Props> = ({ resume }) => {
  const { updatePersonalInfo, updateSummary, updateExperience, updateEducation, updateSkill, updateCertification, updateProject, addExperience, addEducation, addSkill, addCertification, addProject, deleteExperience, deleteEducation, deleteSkill, deleteCertification, deleteProject } = useResume();
  const info = resume.personalInfo;
  const hr = { border: 'none', borderTop: '1px solid #ccc', margin: '16px 0' };
  const sh = { fontSize: '12px', fontWeight: '700' as const, textTransform: 'uppercase' as const, letterSpacing: '2px', color: '#1F2937', borderBottom: '2px solid #1F2937', paddingBottom: '4px', marginBottom: '12px' };

  return (
    <div style={{ fontFamily: "'Times New Roman', Georgia, serif", background: '#fff', minHeight: '1123px', padding: '52px 56px', color: '#1a1a1a' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <EditableText value={info.fullName} onChange={(v) => updatePersonalInfo({ fullName: v })} tag="h1" style={{ fontSize: '28px', fontWeight: '700', letterSpacing: '1px', margin: 0 }} />
        <EditableText value={info.jobTitle} onChange={(v) => updatePersonalInfo({ jobTitle: v })} tag="p" style={{ fontSize: '14px', color: '#555', marginTop: '4px' }} />
        <p style={{ fontSize: '11px', color: '#666', marginTop: '8px' }}>
          {info.email} | {info.phone} | {info.location} | {info.linkedin}
        </p>
      </div>
      <hr style={hr} />

      {/* Summary */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Professional Summary</div>
        <EditableText value={resume.summary} onChange={(v) => updateSummary(v)} tag="p" style={{ fontSize: '12.5px', color: '#333', lineHeight: '1.7' }} multiline />
      </div>

      {/* Experience */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Experience</div>
        {resume.experience.map((exp) => (
          <div key={exp.id} style={{ marginBottom: '14px', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <EditableText value={exp.position} onChange={(v) => updateExperience(exp.id, { position: v })} tag="strong" style={{ fontSize: '13px' }} />
              <span style={{ fontSize: '12px', color: '#555' }}>{exp.startDate} – {exp.endDate}</span>
            </div>
            <EditableText value={exp.company} onChange={(v) => updateExperience(exp.id, { company: v })} tag="div" style={{ fontSize: '12px', color: '#666', fontStyle: 'italic' }} />
            <ul style={{ paddingLeft: '18px', margin: '6px 0 0' }}>
              {exp.description.map((b, bi) => <li key={bi} style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }}>
                <EditableText value={b} onChange={(v) => updateExperience(exp.id, { description: exp.description.map((item, idx) => idx === bi ? v : item) })} tag="span" style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }} />
              </li>)}
            </ul>
            <button onClick={() => deleteExperience(exp.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
        <button onClick={addExperience} style={{ background: 'transparent', border: '1px dashed #ccc', color: '#666', cursor: 'pointer', fontSize: '12px', padding: '4px 8px', marginTop: '8px' }}>+ Add Experience</button>
      </div>

      {/* Education */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Education</div>
        {resume.education.map((edu) => (
          <div key={edu.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', position: 'relative' }}>
            <div>
              <EditableText value={edu.degree} onChange={(v) => updateEducation(edu.id, { degree: v })} tag="div" style={{ fontSize: '13px', fontWeight: '600' }} />
              <EditableText value={edu.institution} onChange={(v) => updateEducation(edu.id, { institution: v })} tag="div" style={{ fontSize: '12px', color: '#555' }} />
            </div>
            <span style={{ fontSize: '12px', color: '#555' }}>{edu.startDate} – {edu.endDate}</span>
            <button onClick={() => deleteEducation(edu.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
        <button onClick={addEducation} style={{ background: 'transparent', border: '1px dashed #ccc', color: '#666', cursor: 'pointer', fontSize: '12px', padding: '4px 8px', marginTop: '8px' }}>+ Add Education</button>
      </div>

      {/* Skills */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Skills</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {resume.skills.map((skill) => (
            <span key={skill.id} style={{ fontSize: '12px', color: '#333', background: '#f3f4f6', padding: '3px 10px', borderRadius: '12px', position: 'relative' }}>
              <EditableText value={skill.name} onChange={(v) => updateSkill(skill.id, { name: v })} tag="span" style={{ fontSize: '12px', color: '#333' }} />
              <button onClick={() => deleteSkill(skill.id)} style={{ marginLeft: '4px', background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', fontSize: '12px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
            </span>
          ))}
          <button onClick={addSkill} style={{ background: 'transparent', border: '1px dashed #ccc', color: '#666', cursor: 'pointer', fontSize: '12px', padding: '3px 10px', borderRadius: '12px' }}>+ Skill</button>
        </div>
      </div>

      {/* Projects */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Projects</div>
        {resume.projects.map((proj) => (
          <div key={proj.id} style={{ marginBottom: '10px', position: 'relative' }}>
            <EditableText value={proj.name} onChange={(v) => updateProject(proj.id, { name: v })} tag="div" style={{ fontSize: '13px', fontWeight: '600' }} />
            <ul style={{ paddingLeft: '18px', margin: '4px 0 0' }}>
              {(proj.description ? [proj.description] : []).map((b, bi) => <li key={bi} style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }}>
                <EditableText value={b} onChange={(v) => updateProject(proj.id, { description: v })} tag="span" style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }} />
              </li>)}
            </ul>
            <button onClick={() => deleteProject(proj.id)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
        <button onClick={addProject} style={{ background: 'transparent', border: '1px dashed #ccc', color: '#666', cursor: 'pointer', fontSize: '12px', padding: '4px 8px', marginTop: '8px' }}>+ Add Project</button>
      </div>

      {/* Certs */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Certifications</div>
        {resume.certifications.map((cert) => (
          <div key={cert.id} style={{ fontSize: '12px', color: '#333', marginBottom: '4px', position: 'relative' }}>
            <EditableText value={cert.name} onChange={(v) => updateCertification(cert.id, { name: v })} tag="span" style={{ fontSize: '12px', color: '#333' }} /> <span style={{ color: '#888' }}>— {cert.issuer}, {cert.date}</span>
            <button onClick={() => deleteCertification(cert.id)} style={{ position: 'absolute', right: 0, top: 0, background: 'transparent', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: '14px', lineHeight: 1, opacity: 0, transition: 'opacity 150ms' }} onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')} onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}>×</button>
          </div>
        ))}
        <button onClick={addCertification} style={{ background: 'transparent', border: '1px dashed #ccc', color: '#666', cursor: 'pointer', fontSize: '12px', padding: '4px 8px', marginTop: '8px' }}>+ Add Certification</button>
      </div>
    </div>
  );
};

export default ClassicCleanTemplate;
