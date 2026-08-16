import React from 'react';
import { ResumeData } from '../../types';
import { makeEditable, SkillDots } from './EditableHelpers';

interface Props { data: ResumeData; onDataChange: (fn: (d: ResumeData) => ResumeData) => void; }

const ModernMinimalTemplate: React.FC<Props> = ({ data, onDataChange }) => {
  const update = onDataChange;
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: '#fff', minHeight: '1123px', padding: '48px 52px', color: '#1a1a1a' }}>
      {/* Name block */}
      <div style={{ borderBottom: '3px solid #3B82F6', paddingBottom: '20px', marginBottom: '28px' }}>
        <h1 style={{ fontSize: '36px', fontWeight: '300', letterSpacing: '-1px', margin: 0 }}
          {...makeEditable(data.name, (v) => update((d) => ({ ...d, name: v })))} />
        <p style={{ fontSize: '16px', color: '#3B82F6', fontWeight: '600', margin: '4px 0 12px' }}
          {...makeEditable(data.title, (v) => update((d) => ({ ...d, title: v })))} />
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '12px', color: '#666' }}>
          <span>{data.contact.email}</span>
          <span>·</span>
          <span>{data.contact.phone}</span>
          <span>·</span>
          <span>{data.contact.location}</span>
          <span>·</span>
          <span>{data.contact.linkedin}</span>
        </div>
      </div>

      {/* Summary */}
      <p style={{ fontSize: '13px', color: '#444', lineHeight: '1.7', marginBottom: '28px' }}
        {...makeEditable(data.summary, (v) => update((d) => ({ ...d, summary: v })))} />

      {/* Two columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '36px' }}>
        {/* Left */}
        <div>
          <h2 style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginBottom: '14px' }}>Skills</h2>
          {data.skills.map((skill, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '12px', color: '#333' }}
                {...makeEditable(skill.name, (v) => update((d) => { const skills = [...d.skills]; skills[i] = { ...skills[i], name: v }; return { ...d, skills }; }))} />
              <SkillDots level={skill.level} color="#3B82F6" />
            </div>
          ))}

          <h2 style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginTop: '24px', marginBottom: '14px' }}>Education</h2>
          {data.education.map((edu) => (
            <div key={edu.id} style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#111' }}>{edu.degree}</div>
              <div style={{ fontSize: '12px', color: '#555' }}>{edu.school}</div>
              <div style={{ fontSize: '11px', color: '#888' }}>{edu.startDate} – {edu.endDate}</div>
            </div>
          ))}

          <h2 style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginTop: '24px', marginBottom: '14px' }}>Languages</h2>
          {data.languages.map((lang) => (
            <div key={lang.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span>{lang.language}</span>
              <span style={{ color: '#888' }}>{lang.proficiency}</span>
            </div>
          ))}
        </div>

        {/* Right */}
        <div>
          <h2 style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginBottom: '14px' }}>Experience</h2>
          {data.experience.map((exp, i) => (
            <div key={exp.id} style={{ marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ fontSize: '13px', fontWeight: '700', color: '#111' }}
                  {...makeEditable(exp.title, (v) => update((d) => { const experience = [...d.experience]; experience[i] = { ...experience[i], title: v }; return { ...d, experience }; }))} />
                <span style={{ fontSize: '11px', color: '#3B82F6', fontWeight: '500', whiteSpace: 'nowrap', marginLeft: '8px' }}>{exp.startDate} – {exp.endDate}</span>
              </div>
              <div style={{ fontSize: '12px', color: '#555', marginBottom: '6px' }}
                {...makeEditable(exp.company, (v) => update((d) => { const experience = [...d.experience]; experience[i] = { ...experience[i], company: v }; return { ...d, experience }; }))} />
              <ul style={{ paddingLeft: '16px', margin: 0 }}>
                {exp.bullets.map((b, bi) => (
                  <li key={bi} style={{ fontSize: '12px', color: '#444', lineHeight: '1.6', marginBottom: '3px' }}
                    {...makeEditable(b, (v) => update((d) => { const experience = [...d.experience]; const bullets = [...experience[i].bullets]; bullets[bi] = v; experience[i] = { ...experience[i], bullets }; return { ...d, experience }; }))} />
                ))}
              </ul>
            </div>
          ))}

          <h2 style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginTop: '16px', marginBottom: '14px' }}>Projects</h2>
          {data.projects.map((proj) => (
            <div key={proj.id} style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#111' }}>{proj.name}</div>
              <ul style={{ paddingLeft: '16px', margin: '4px 0 0' }}>
                {proj.bullets.map((b, bi) => (
                  <li key={bi} style={{ fontSize: '12px', color: '#444', lineHeight: '1.6' }}>{b}</li>
                ))}
              </ul>
            </div>
          ))}

          <h2 style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', color: '#3B82F6', marginTop: '16px', marginBottom: '10px' }}>Certifications</h2>
          {data.certifications.map((cert) => (
            <div key={cert.id} style={{ fontSize: '12px', color: '#333', marginBottom: '5px' }}>
              {cert.name} <span style={{ color: '#888' }}>— {cert.issuer}, {cert.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModernMinimalTemplate;
