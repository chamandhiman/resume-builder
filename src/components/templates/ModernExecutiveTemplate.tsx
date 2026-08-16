import React from 'react';
import { ResumeData } from '../../types';
import { makeEditable } from './EditableHelpers';

const ModernExecutiveTemplate: React.FC<{ data: ResumeData; onDataChange: (updater: (d: ResumeData) => ResumeData) => void }> = ({ data, onDataChange }) => {
  const update = (fn: (d: ResumeData) => ResumeData) => onDataChange(fn);

  return (
    <div style={{ padding: 22, minHeight: '1123px', fontFamily: "'Poppins', 'Inter', sans-serif", background: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 {...makeEditable(data.name, (v) => update((d) => ({ ...d, name: v })))}>{data.name}</h1>
          <div {...makeEditable(data.title, (v) => update((d) => ({ ...d, title: v })))} style={{ color: '#666' }} />
        </div>
      </div>

      <section style={{ marginTop: 12 }}>
        <h4>Professional Summary</h4>
        <div {...makeEditable(data.summary, (v) => update((d) => ({ ...d, summary: v })))} />
      </section>
    </div>
  );
};

export default ModernExecutiveTemplate;
