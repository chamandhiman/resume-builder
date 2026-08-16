import React from 'react';
import { ResumeData } from '../../types';
import { makeEditable, SkillDots } from './EditableHelpers';

interface Props {
  data: ResumeData;
  onDataChange: (updater: (prev: ResumeData) => ResumeData) => void;
}

const s = {
  root: { fontFamily: "'Poppins', 'Inter', sans-serif", background: '#fff', minHeight: '1123px', display: 'flex', flexDirection: 'column' as const },
  header: { background: '#0F0F0F', padding: '32px 36px 28px', display: 'flex', gap: '24px', alignItems: 'flex-start' },
  photoCircle: {
    width: '88px', height: '88px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #E8FF5A, #B8E000)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '28px', fontWeight: '800', color: '#0F0F0F',
    flexShrink: 0, border: '3px solid #E8FF5A',
  },
  headerInfo: { flex: 1 },
  name: { fontSize: '32px', fontWeight: '800', color: '#E8FF5A', lineHeight: 1.1, display: 'block' },
  nameReg: { color: '#ffffff' },
  title: { fontSize: '15px', fontWeight: '400', color: '#A0A0A0', marginTop: '4px', display: 'block' },
  summary: { fontSize: '12px', color: '#C0C0C0', lineHeight: '1.6', marginTop: '10px', display: 'block', maxWidth: '480px' },
  contactRow: { display: 'flex', gap: '20px', flexWrap: 'wrap' as const, marginTop: '12px' },
  contactItem: { fontSize: '11px', color: '#888', display: 'flex', alignItems: 'center', gap: '5px' },
  body: { display: 'grid', gridTemplateColumns: '1fr 1.6fr', flex: 1 },
  leftCol: { background: '#F9F9F9', padding: '24px 20px', borderRight: '1px solid #E8E8E8' },
  rightCol: { padding: '24px 24px' },
  sectionTitle: { fontSize: '10px', fontWeight: '800', textTransform: 'uppercase' as const, letterSpacing: '2px', color: '#E8FF5A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' },
  dot: { width: '6px', height: '6px', borderRadius: '50%', background: '#E8FF5A', flexShrink: 0 as const },
  skillRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  skillName: { fontSize: '12px', color: '#333', fontWeight: '500' },
  expItem: { marginBottom: '18px' },
  expTitle: { fontSize: '13px', fontWeight: '700', color: '#111' },
  expCompany: { fontSize: '12px', color: '#555', marginTop: '1px' },
  expDate: { fontSize: '10px', color: '#E8FF5A', fontWeight: '600', marginTop: '3px' },
  bullet: { fontSize: '11.5px', color: '#444', lineHeight: '1.6', paddingLeft: '12px', position: 'relative' as const, marginTop: '4px', display: 'block' },
  eduItem: { marginBottom: '14px' },
  certItem: { fontSize: '11.5px', color: '#333', marginBottom: '6px' },
  certIssuer: { fontSize: '10px', color: '#888' },
  langRow: { display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#333', marginBottom: '6px' },
  projItem: { marginBottom: '14px' },
  projName: { fontSize: '13px', fontWeight: '700', color: '#111' },
  projUrl: { fontSize: '10px', color: '#E8FF5A', textDecoration: 'none' },
};

const NeonProTemplate: React.FC<Props> = ({ data, onDataChange }) => {
  const update = (fn: (d: ResumeData) => ResumeData) => onDataChange(fn);

  const initials = data.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div style={s.root}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.photoCircle}>{initials}</div>
        <div style={s.headerInfo}>
          <span
            style={s.name}
            {...makeEditable(data.name, (v) => update((d) => ({ ...d, name: v })))}
          />
          <span
            style={s.title}
            {...makeEditable(data.title, (v) => update((d) => ({ ...d, title: v })))}
          />
          <span
            style={s.summary}
            {...makeEditable(data.summary, (v) => update((d) => ({ ...d, summary: v }), )}
          />
          <div style={s.contactRow}>
            <span style={s.contactItem}>
              📞 <span {...makeEditable(data.contact.phone, (v) => update((d) => ({ ...d, contact: { ...d.contact, phone: v } })))} />
            </span>
            <span style={s.contactItem}>
              ✉️ <span {...makeEditable(data.contact.email, (v) => update((d) => ({ ...d, contact: { ...d.contact, email: v } })))} />
            </span>
            <span style={s.contactItem}>
              📍 <span {...makeEditable(data.contact.location, (v) => update((d) => ({ ...d, contact: { ...d.contact, location: v } })))} />
            </span>
            <span style={s.contactItem}>
              💼 <span {...makeEditable(data.contact.linkedin, (v) => update((d) => ({ ...d, contact: { ...d.contact, linkedin: v } })))} />
            </span>
            <span style={s.contactItem}>
              🐙 <span {...makeEditable(data.contact.github, (v) => update((d) => ({ ...d, contact: { ...d.contact, github: v } })))} />
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={s.body}>
        {/* Left Column */}
        <div style={s.leftCol}>
          {/* Skills */}
          <div style={{ marginBottom: '24px' }}>
            <div style={s.sectionTitle}><div style={s.dot} /> Skills</div>
            {data.skills.map((skill, i) => (
              <div key={i} style={s.skillRow}>
                <span style={s.skillName}
                  {...makeEditable(skill.name, (v) => update((d) => {
                    const skills = [...d.skills];
                    skills[i] = { ...skills[i], name: v };
                    return { ...d, skills };
                  }))
                } />
                <SkillDots level={skill.level} color="#E8FF5A" />
              </div>
            ))}
          </div>

          {/* Education */}
          <div style={{ marginBottom: '24px' }}>
            <div style={s.sectionTitle}><div style={s.dot} /> Education</div>
            {data.education.map((edu, i) => (
              <div key={edu.id} style={s.eduItem}>
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#111' }}
                  {...makeEditable(edu.degree, (v) => update((d) => {
                    const education = [...d.education];
                    education[i] = { ...education[i], degree: v };
                    return { ...d, education };
                  }))} />
                <div style={{ fontSize: '11px', color: '#555', marginTop: '2px' }}
                  {...makeEditable(edu.school, (v) => update((d) => {
                    const education = [...d.education];
                    education[i] = { ...education[i], school: v };
                    return { ...d, education };
                  }))} />
                <div style={{ fontSize: '10px', color: '#888', marginTop: '2px' }}>
                  {edu.startDate} – {edu.endDate}{edu.gpa ? ` | GPA: ${edu.gpa}` : ''}
                </div>
              </div>
            ))}
          </div>

          {/* Languages */}
          <div style={{ marginBottom: '24px' }}>
            <div style={s.sectionTitle}><div style={s.dot} /> Languages</div>
            {data.languages.map((lang, i) => (
              <div key={lang.id} style={s.langRow}>
                <span {...makeEditable(lang.language, (v) => update((d) => {
                  const languages = [...d.languages];
                  languages[i] = { ...languages[i], language: v };
                  return { ...d, languages };
                }))} />
                <span style={{ color: '#888', fontSize: '11px' }}
                  {...makeEditable(lang.proficiency, (v) => update((d) => {
                    const languages = [...d.languages];
                    languages[i] = { ...languages[i], proficiency: v };
                    return { ...d, languages };
                  }))} />
              </div>
            ))}
          </div>

          {/* Certifications */}
          <div>
            <div style={s.sectionTitle}><div style={s.dot} /> Certifications</div>
            {data.certifications.map((cert, i) => (
              <div key={cert.id} style={{ marginBottom: '8px' }}>
                <div style={s.certItem}
                  {...makeEditable(cert.name, (v) => update((d) => {
                    const certifications = [...d.certifications];
                    certifications[i] = { ...certifications[i], name: v };
                    return { ...d, certifications };
                  }))} />
                <div style={s.certIssuer}>
                  <span {...makeEditable(cert.issuer, (v) => update((d) => {
                    const certifications = [...d.certifications];
                    certifications[i] = { ...certifications[i], issuer: v };
                    return { ...d, certifications };
                  }))} /> · {cert.date}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div style={s.rightCol}>
          {/* Experience */}
          <div style={{ marginBottom: '24px' }}>
            <div style={s.sectionTitle}><div style={s.dot} /> Experience</div>
            {data.experience.map((exp, i) => (
              <div key={exp.id} style={s.expItem}>
                <div style={s.expTitle}
                  {...makeEditable(exp.title, (v) => update((d) => {
                    const experience = [...d.experience];
                    experience[i] = { ...experience[i], title: v };
                    return { ...d, experience };
                  }))} />
                <div style={s.expCompany}
                  {...makeEditable(exp.company, (v) => update((d) => {
                    const experience = [...d.experience];
                    experience[i] = { ...experience[i], company: v };
                    return { ...d, experience };
                  }))} />
                <div style={s.expDate}>{exp.startDate} – {exp.endDate}</div>
                <ul style={{ listStyle: 'disc', paddingLeft: '16px', marginTop: '6px' }}>
                  {exp.bullets.map((bullet, bi) => (
                    <li key={bi} style={s.bullet}
                      {...makeEditable(bullet, (v) => update((d) => {
                        const experience = [...d.experience];
                        const bullets = [...experience[i].bullets];
                        bullets[bi] = v;
                        experience[i] = { ...experience[i], bullets };
                        return { ...d, experience };
                      }))} />
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Projects */}
          <div style={{ marginBottom: '24px' }}>
            <div style={s.sectionTitle}><div style={s.dot} /> Projects</div>
            {data.projects.map((proj, i) => (
              <div key={proj.id} style={s.projItem}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={s.projName}
                    {...makeEditable(proj.name, (v) => update((d) => {
                      const projects = [...d.projects];
                      projects[i] = { ...projects[i], name: v };
                      return { ...d, projects };
                    }))} />
                  {proj.url && <span style={s.projUrl}>{proj.url}</span>}
                </div>
                <ul style={{ listStyle: 'disc', paddingLeft: '16px', marginTop: '4px' }}>
                  {proj.bullets.map((bullet, bi) => (
                    <li key={bi} style={s.bullet}
                      {...makeEditable(bullet, (v) => update((d) => {
                        const projects = [...d.projects];
                        const bullets = [...projects[i].bullets];
                        bullets[bi] = v;
                        projects[i] = { ...projects[i], bullets };
                        return { ...d, projects };
                      }))} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NeonProTemplate;
