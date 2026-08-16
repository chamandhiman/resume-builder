import React from 'react';
import { ResumeData } from '../../types';
import { makeEditable } from './EditableHelpers';

const TechProfessionalTemplate: React.FC<{ data: ResumeData; onDataChange: (updater: (d: ResumeData) => ResumeData) => void }> = ({ data, onDataChange }) => {
  const update = (fn: (d: ResumeData) => ResumeData) => onDataChange(fn);

  return (
    <div style={{ padding: 20, minHeight: '1123px', fontFamily: "'Inter', sans-serif", background: '#fff' }}>
      <div style={{ borderLeft: '4px solid #10B981', paddingLeft: 12 }}>
        <h2 {...makeEditable(data.name, (v) => update((d) => ({ ...d, name: v })))}>{data.name}</h2>
        <div {...makeEditable(data.title, (v) => update((d) => ({ ...d, title: v })))} style={{ color: '#666' }} />
      </div>
      <section style={{ marginTop: 10 }}>
        <h4>Summary</h4>
        <div {...makeEditable(data.summary, (v) => update((d) => ({ ...d, summary: v })))} />
      </section>
    </div>
  );
};

export default TechProfessionalTemplate;
