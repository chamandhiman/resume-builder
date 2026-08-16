import React from 'react';
import { ResumeData } from '../../types';
import { makeEditable, SkillDots } from './EditableHelpers';

interface Props { data: ResumeData; onDataChange: (fn: (d: ResumeData) => ResumeData) => void; }

const ProfessionalTemplate: React.FC<Props> = ({ data, onDataChange }) => {
  const update = onDataChange;
  const accent = '#6366F1';
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: '#fff', minHeight: '1123px', display: 'flex' }}>
      {/* Sidebar */}
      <div style={{ width: '220px', background: '#1E1B4B', padding: '32px 20px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: '800', color: '#fff', margin: '0 auto 12px' }}>
            {data.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div style={{ fontSize: '15px', fontWeight: '700', color: '#fff', lineHeight: 1.2 }}
            {...makeEditable(data.name, (v) => update((d) => ({ ...d, name: v })))} />
          <div style={{ fontSize: '11px', color: '#A5B4FC', marginTop: '4px' }}
            {...makeEditable(data.title, (v) => update((d) => ({ ...d, title: v })))} />
        </div>

        <div>
          <div style={{ fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: '#A5B4FC', marginBottom: '10px' }}>Contact</div>
          {[
            { icon: '✉', val: data.contact.email },
            { icon: '☎', val: data.contact.phone },
            { icon: '📍', val: data.contact.location },
            { icon: '💼', val: data.contact.linkedin },
            { icon: '🐙', val: data.contact.github },
          ].map((c, i) => (
            <div key={i} style={{ fontSize: '10px', color: '#C7D2FE', marginBottom: '6px', display: 'flex', gap: '6px', wordBreak: 'break-all' }}>
              <span style={{ flexShrink: 0 }}>{c.icon}</span>{c.val}
            </div>
          ))}
        </div>

        <div>
          <div style={{ fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: '#A5B4FC', marginBottom: '10px' }}>Skills</div>
          {data.skills.map((skill, i) => (
            <div key={i} style={{ marginBottom: '8px' }}>
              <div style={{ fontSize: '11px', color: '#E0E7FF', marginBottom: '3px' }}>{skill.name}</div>
              <SkillDots level={skill.level} color="#6366F1" />
            </div>
          ))}
        </div>

        <div>
          <div style={{ fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: '#A5B4FC', marginBottom: '10px' }}>Languages</div>
          {data.languages.map((lang) => (
            <div key={lang.id} style={{ fontSize: '11px', color: '#C7D2FE', marginBottom: '5px', display: 'flex', justifyContent: 'space-between' }}>
              <span>{lang.language}</span><span style={{ color: '#A5B4FC' }}>{lang.proficiency}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, padding: '36px 32px', overflow: 'hidden' }}>
        <p style={{ fontSize: '12.5px', color: '#444', lineHeight: '1.7', marginBottom: '24px', borderLeft: `3px solid ${accent}`, paddingLeft: '12px' }}
          {...makeEditable(data.summary, (v) => update((d) => ({ ...d, summary: v })))} />

        <h2 style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: accent, marginBottom: '14px' }}>Experience</h2>
        {data.experience.map((exp, i) => (
          <div key={exp.id} style={{ marginBottom: '16px', paddingLeft: '12px', borderLeft: '2px solid #E5E7EB' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong style={{ fontSize: '13px' }}
                {...makeEditable(exp.title, (v) => update((d) => { const experience = [...d.experience]; experience[i] = { ...experience[i], title: v }; return { ...d, experience }; }))} />
              <span style={{ fontSize: '11px', color: accent, fontWeight: '600' }}>{exp.startDate} – {exp.endDate}</span>
            </div>
            <div style={{ fontSize: '12px', color: '#555', marginBottom: '6px' }}
              {...makeEditable(exp.company, (v) => update((d) => { const experience = [...d.experience]; experience[i] = { ...experience[i], company: v }; return { ...d, experience }; }))} />
            <ul style={{ paddingLeft: '16px', margin: 0 }}>
              {exp.bullets.map((b, bi) => <li key={bi} style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }}>{b}</li>)}
            </ul>
          </div>
        ))}

        <h2 style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: accent, margin: '20px 0 14px' }}>Projects</h2>
        {data.projects.map((proj) => (
          <div key={proj.id} style={{ marginBottom: '12px', paddingLeft: '12px', borderLeft: '2px solid #E5E7EB' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#111' }}>{proj.name}</div>
            <ul style={{ paddingLeft: '16px', margin: '4px 0 0' }}>
              {proj.bullets.map((b, bi) => <li key={bi} style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }}>{b}</li>)}
            </ul>
          </div>
        ))}

        <h2 style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: accent, margin: '20px 0 14px' }}>Education</h2>
        {data.education.map((edu) => (
          <div key={edu.id} style={{ marginBottom: '10px' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#111' }}>{edu.degree}</div>
            <div style={{ fontSize: '12px', color: '#555' }}>{edu.school} · {edu.startDate}–{edu.endDate}</div>
          </div>
        ))}

        <h2 style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', color: accent, margin: '20px 0 10px' }}>Certifications</h2>
        {data.certifications.map((c) => <div key={c.id} style={{ fontSize: '12px', color: '#333', marginBottom: '4px' }}>{c.name} — {c.issuer} ({c.date})</div>)}
      </div>
    </div>
  );
};

export default ProfessionalTemplate;
