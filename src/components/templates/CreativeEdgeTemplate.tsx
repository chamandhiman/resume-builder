import React from 'react';
import { ResumeData } from '../../types';
import { makeEditable } from './EditableHelpers';

const CreativeEdgeTemplate: React.FC<{ data: ResumeData; onDataChange: (updater: (d: ResumeData) => ResumeData) => void }> = ({ data, onDataChange }) => {
  const update = (fn: (d: ResumeData) => ResumeData) => onDataChange(fn);

  return (
    <div style={{ padding: 24, minHeight: '1123px', fontFamily: "'Poppins', 'Inter', sans-serif", background: '#fff' }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <h2 {...makeEditable(data.name, (v) => update((d) => ({ ...d, name: v })))}>{data.name}</h2>
          <div {...makeEditable(data.title, (v) => update((d) => ({ ...d, title: v })))}>{data.title}</div>
        </div>
      </div>
      <section style={{ marginTop: 12 }}>
        <h4>Summary</h4>
        <div {...makeEditable(data.summary, (v) => update((d) => ({ ...d, summary: v })))} />
      </section>
    </div>
  );
};

export default CreativeEdgeTemplate;
