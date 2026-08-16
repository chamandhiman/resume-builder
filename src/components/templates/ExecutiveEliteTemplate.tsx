import React from 'react';
import { ResumeData } from '../../types';
import { makeEditable } from './EditableHelpers';

const ExecutiveEliteTemplate: React.FC<{ data: ResumeData; onDataChange: (updater: (d: ResumeData) => ResumeData) => void }> = ({ data, onDataChange }) => {
  const update = (fn: (d: ResumeData) => ResumeData) => onDataChange(fn);

  return (
    <div style={{ padding: 28, minHeight: '1123px', fontFamily: "'Poppins', 'Inter', sans-serif" }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h1 {...makeEditable(data.name, (v) => update((d) => ({ ...d, name: v })))} style={{ color: '#D97706' } as any}>{data.name}</h1>
        <div style={{ textAlign: 'right' }}>
          <div {...makeEditable(data.title, (v) => update((d) => ({ ...d, title: v })))}>{data.title}</div>
          <div style={{ fontSize: 12, color: '#666' }} {...makeEditable(data.contact.email, (v) => update((d) => ({ ...d, contact: { ...d.contact, email: v } })))}>{data.contact.email}</div>
        </div>
      </div>

      <section style={{ marginTop: 10 }}>
        <h3 style={{ color: '#333' }}>Professional Summary</h3>
        <div {...makeEditable(data.summary, (v) => update((d) => ({ ...d, summary: v })))} />
      </section>
    </div>
  );
};

export default ExecutiveEliteTemplate;
