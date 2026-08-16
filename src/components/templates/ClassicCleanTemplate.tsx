import React from 'react';
import { ResumeData } from '../../types';
import { makeEditable } from './EditableHelpers';

interface Props { data: ResumeData; onDataChange: (fn: (d: ResumeData) => ResumeData) => void; }

const ClassicCleanTemplate: React.FC<Props> = ({ data, onDataChange }) => {
  const update = onDataChange;
  const hr = { border: 'none', borderTop: '1px solid #ccc', margin: '16px 0' };
  const sh = { fontSize: '12px', fontWeight: '700' as const, textTransform: 'uppercase' as const, letterSpacing: '2px', color: '#1F2937', borderBottom: '2px solid #1F2937', paddingBottom: '4px', marginBottom: '12px' };
  return (
    <div style={{ fontFamily: "'Times New Roman', Georgia, serif", background: '#fff', minHeight: '1123px', padding: '52px 56px', color: '#1a1a1a' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', letterSpacing: '1px', margin: 0 }}
          {...makeEditable(data.name, (v) => update((d) => ({ ...d, name: v })))} />
        <p style={{ fontSize: '14px', color: '#555', marginTop: '4px' }}
          {...makeEditable(data.title, (v) => update((d) => ({ ...d, title: v })))} />
        <p style={{ fontSize: '11px', color: '#666', marginTop: '8px' }}>
          {data.contact.email} | {data.contact.phone} | {data.contact.location} | {data.contact.linkedin}
        </p>
      </div>
      <hr style={hr} />

      {/* Summary */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Professional Summary</div>
        <p style={{ fontSize: '12.5px', color: '#333', lineHeight: '1.7' }}
          {...makeEditable(data.summary, (v) => update((d) => ({ ...d, summary: v })))} />
      </div>

      {/* Experience */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Experience</div>
        {data.experience.map((exp, i) => (
          <div key={exp.id} style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <strong style={{ fontSize: '13px' }}
                {...makeEditable(exp.title, (v) => update((d) => { const experience = [...d.experience]; experience[i] = { ...experience[i], title: v }; return { ...d, experience }; }))} />
              <span style={{ fontSize: '12px', color: '#555' }}>{exp.startDate} – {exp.endDate}</span>
            </div>
            <div style={{ fontSize: '12px', color: '#666', fontStyle: 'italic' }}
              {...makeEditable(exp.company, (v) => update((d) => { const experience = [...d.experience]; experience[i] = { ...experience[i], company: v }; return { ...d, experience }; }))} />
            <ul style={{ paddingLeft: '18px', margin: '6px 0 0' }}>
              {exp.bullets.map((b, bi) => <li key={bi} style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }}>{b}</li>)}
            </ul>
          </div>
        ))}
      </div>

      {/* Education */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Education</div>
        {data.education.map((edu) => (
          <div key={edu.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: '600' }}>{edu.degree}</div>
              <div style={{ fontSize: '12px', color: '#555' }}>{edu.school}{edu.gpa ? ` | GPA: ${edu.gpa}` : ''}</div>
            </div>
            <span style={{ fontSize: '12px', color: '#555' }}>{edu.startDate} – {edu.endDate}</span>
          </div>
        ))}
      </div>

      {/* Skills */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Skills</div>
        <p style={{ fontSize: '12px', color: '#333' }}>{data.skills.map((s) => s.name).join(' • ')}</p>
      </div>

      {/* Projects */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Projects</div>
        {data.projects.map((proj) => (
          <div key={proj.id} style={{ marginBottom: '10px' }}>
            <div style={{ fontSize: '13px', fontWeight: '600' }}>{proj.name} {proj.url && <span style={{ fontSize: '11px', color: '#555', fontWeight: '400' }}>— {proj.url}</span>}</div>
            <ul style={{ paddingLeft: '18px', margin: '4px 0 0' }}>
              {proj.bullets.map((b, bi) => <li key={bi} style={{ fontSize: '12px', color: '#333', lineHeight: '1.6' }}>{b}</li>)}
            </ul>
          </div>
        ))}
      </div>

      {/* Certs */}
      <div style={{ marginBottom: '20px' }}>
        <div style={sh}>Certifications</div>
        {data.certifications.map((c) => (
          <div key={c.id} style={{ fontSize: '12px', color: '#333', marginBottom: '4px' }}>
            {c.name} — {c.issuer} ({c.date})
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClassicCleanTemplate;
