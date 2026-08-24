import React from 'react';
import { TemplateRegistryEntry } from '../../data/templates/templateRegistry';

interface Props {
  templateId: string;
  accentColor?: string;
}

const getTemplateColor = (id: string) => {
  switch (id) {
    case 'neon-pro': return '#0F0F0F';
    case 'modern-minimal': return '#3B82F6';
    case 'classic-clean': return '#1F2937';
    case 'professional': return '#6366F1';
    case 'executive-elite': return '#D97706';
    case 'creative-edge': return '#EC4899';
    case 'tech-professional': return '#10B981';
    case 'modern-executive': return '#8B5CF6';
    default: return '#DFFF00';
  }
};

const TemplateThumbnail: React.FC<Props> = ({ templateId, accentColor }) => {
  const color = getTemplateColor(templateId);

  if (templateId === 'neon-pro') {
    return (
      <div className="template-thumb-canvas" style={{ background: '#0F0F0F' }}>
        <div className="template-thumb-header" style={{ background: color, padding: '3px 4px', display: 'flex', gap: '3px', alignItems: 'center' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#E8FF5A', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ width: '60%', height: '3px', background: '#E8FF5A', borderRadius: '2px' }} />
            <div style={{ width: '40%', height: '2px', background: '#888', borderRadius: '1px', marginTop: '2px' }} />
          </div>
        </div>
        <div style={{ display: 'flex', height: '100%' }}>
          <div style={{ width: '35%', padding: '3px', borderRight: '1px solid #222' }}>
            <div style={{ height: '2px', width: '70%', background: accentColor || '#E8FF5A', borderRadius: '1px', marginBottom: '2px' }} />
            {[1,2,3,4].map(i => (
              <div key={i} style={{ height: '2px', width: '90%', background: '#333', borderRadius: '1px', marginBottom: '2px' }} />
            ))}
            <div style={{ height: '2px', width: '50%', background: '#555', borderRadius: '1px', marginBottom: '4px' }} />
            {[1,2,3].map(i => (
              <div key={i} style={{ height: '2px', width: '85%', background: '#2a2a2a', borderRadius: '1px', marginBottom: '1px' }} />
            ))}
          </div>
          <div style={{ flex: 1, padding: '3px' }}>
            <div style={{ height: '2px', width: '50%', background: accentColor || '#E8FF5A', borderRadius: '1px', marginBottom: '3px' }} />
            {[1,2,3,4].map(i => (
              <div key={i} style={{ height: '2px', width: '100%', background: '#2a2a2a', borderRadius: '1px', marginBottom: '2px' }} />
            ))}
            <div style={{ height: '2px', width: '40%', background: '#333', borderRadius: '1px', marginBottom: '3px', marginTop: '4px' }} />
            {[1,2,3].map(i => (
              <div key={i} style={{ height: '2px', width: '100%', background: '#2a2a2a', borderRadius: '1px', marginBottom: '2px' }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (templateId === 'modern-minimal') {
    return (
      <div className="template-thumb-canvas" style={{ background: '#ffffff' }}>
        <div style={{ padding: '5px 4px 3px', borderBottom: '2px solid #3B82F6' }}>
          <div style={{ height: '3px', width: '50%', background: '#111', borderRadius: '1px', marginBottom: '2px' }} />
          <div style={{ height: '2px', width: '30%', background: '#888', borderRadius: '1px' }} />
        </div>
        <div style={{ padding: '4px' }}>
          <div style={{ height: '2px', width: '40%', background: '#3B82F6', borderRadius: '1px', marginBottom: '3px' }} />
          {[1,2,3,4,5].map(i => (
            <div key={i} style={{ height: '2px', width: '100%', background: '#ddd', borderRadius: '1px', marginBottom: '2px' }} />
          ))}
          <div style={{ height: '2px', width: '35%', background: '#3B82F6', borderRadius: '1px', marginBottom: '3px', marginTop: '3px' }} />
          {[1,2,3].map(i => (
            <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />
          ))}
          <div style={{ height: '2px', width: '30%', background: '#3B82F6', borderRadius: '1px', marginBottom: '3px', marginTop: '3px' }} />
          {[1,2,3,4].map(i => (
            <div key={i} style={{ height: '2px', width: '90%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />
          ))}
        </div>
      </div>
    );
  }

  if (templateId === 'classic-clean') {
    return (
      <div className="template-thumb-canvas" style={{ background: '#ffffff' }}>
        <div style={{ padding: '4px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>
          <div style={{ height: '3px', width: '60%', background: '#1F2937', borderRadius: '1px', margin: '0 auto 2px' }} />
          <div style={{ height: '2px', width: '40%', background: '#888', borderRadius: '1px', margin: '0 auto' }} />
        </div>
        <div style={{ padding: '4px' }}>
          <div style={{ display: 'flex', gap: '4px', marginBottom: '3px' }}>
            <div style={{ flex: 1 }}>{[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#ddd', borderRadius: '1px', marginBottom: '2px' }} />)}</div>
            <div style={{ flex: 1 }}>{[1,2,3].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}</div>
          </div>
          <div style={{ height: '2px', width: '40%', background: '#1F2937', borderRadius: '1px', marginBottom: '3px' }} />
          {[1,2,3].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
          <div style={{ height: '2px', width: '35%', background: '#1F2937', borderRadius: '1px', marginBottom: '3px', marginTop: '3px' }} />
          {[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '90%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
        </div>
      </div>
    );
  }

  if (templateId === 'professional') {
    return (
      <div className="template-thumb-canvas" style={{ background: '#ffffff' }}>
        <div style={{ width: '100%', height: '100%', display: 'flex' }}>
          <div style={{ width: '30%', background: '#F9F9F9', padding: '3px', borderRight: '1px solid #eee' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#6366F1', margin: '0 auto 3px' }} />
            <div style={{ height: '2px', width: '60%', background: '#6366F1', borderRadius: '1px', margin: '0 auto 2px' }} />
            {[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '90%', background: '#ddd', borderRadius: '1px', margin: '0 auto 2px' }} />)}
            <div style={{ height: '2px', width: '50%', background: '#6366F1', borderRadius: '1px', margin: '4px auto 2px' }} />
            {[1,2,3].map(i => <div key={i} style={{ height: '2px', width: '90%', background: '#eee', borderRadius: '1px', margin: '0 auto 2px' }} />)}
          </div>
          <div style={{ flex: 1, padding: '3px' }}>
            <div style={{ height: '2px', width: '50%', background: '#6366F1', borderRadius: '1px', marginBottom: '3px' }} />
            {[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
            <div style={{ height: '2px', width: '40%', background: '#6366F1', borderRadius: '1px', marginBottom: '3px', marginTop: '4px' }} />
            {[1,2,3].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
          </div>
        </div>
      </div>
    );
  }

  if (templateId === 'executive-elite') {
    return (
      <div className="template-thumb-canvas" style={{ background: '#ffffff' }}>
        <div style={{ background: '#1a1a1a', padding: '4px', display: 'flex', gap: '3px', alignItems: 'center' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#D97706', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ height: '3px', width: '60%', background: '#D97706', borderRadius: '1px' }} />
            <div style={{ height: '2px', width: '30%', background: '#888', borderRadius: '1px', marginTop: '2px' }} />
          </div>
        </div>
        <div style={{ padding: '4px' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ height: '2px', width: '80%', background: '#D97706', borderRadius: '1px', marginBottom: '3px' }} />
              {[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ height: '2px', width: '70%', background: '#D97706', borderRadius: '1px', marginBottom: '3px' }} />
              {[1,2,3].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
            </div>
          </div>
          <div style={{ height: '2px', width: '40%', background: '#D97706', borderRadius: '1px', marginBottom: '3px', marginTop: '3px' }} />
          {[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '90%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
        </div>
      </div>
    );
  }

  if (templateId === 'creative-edge') {
    return (
      <div className="template-thumb-canvas" style={{ background: '#ffffff' }}>
        <div style={{ background: 'linear-gradient(135deg, #EC4899, #8B5CF6)', padding: '3px 4px', display: 'flex', gap: '3px', alignItems: 'center' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#fff', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ height: '3px', width: '60%', background: '#fff', borderRadius: '1px' }} />
            <div style={{ height: '2px', width: '30%', background: 'rgba(255,255,255,0.7)', borderRadius: '1px', marginTop: '2px' }} />
          </div>
        </div>
        <div style={{ padding: '4px' }}>
          <div style={{ height: '2px', width: '50%', background: '#EC4899', borderRadius: '1px', marginBottom: '3px' }} />
          {[1,2,3,4,5].map(i => (
            <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />
          ))}
          <div style={{ height: '2px', width: '35%', background: '#8B5CF6', borderRadius: '1px', marginBottom: '3px', marginTop: '4px' }} />
          {[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '90%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
        </div>
      </div>
    );
  }

  if (templateId === 'tech-professional') {
    return (
      <div className="template-thumb-canvas" style={{ background: '#0F172A' }}>
        <div style={{ padding: '3px 4px', borderBottom: '1px solid #1E293B' }}>
          <div style={{ height: '3px', width: '55%', background: '#10B981', borderRadius: '1px', marginBottom: '2px' }} />
          <div style={{ height: '2px', width: '30%', background: '#64748B', borderRadius: '1px' }} />
        </div>
        <div style={{ padding: '4px' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ height: '2px', width: '70%', background: '#10B981', borderRadius: '1px', marginBottom: '3px' }} />
              {[1,2,3,4,5].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#1E293B', borderRadius: '1px', marginBottom: '2px' }} />)}
              <div style={{ height: '2px', width: '50%', background: '#10B981', borderRadius: '1px', marginBottom: '3px', marginTop: '3px' }} />
              {[1,2,3].map(i => <div key={i} style={{ height: '2px', width: '90%', background: '#1E293B', borderRadius: '1px', marginBottom: '2px' }} />)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ height: '2px', width: '60%', background: '#10B981', borderRadius: '1px', marginBottom: '3px' }} />
              {[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#1E293B', borderRadius: '1px', marginBottom: '2px' }} />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (templateId === 'modern-executive') {
    return (
      <div className="template-thumb-canvas" style={{ background: '#ffffff' }}>
        <div style={{ padding: '4px 4px 3px', borderBottom: '2px solid #8B5CF6' }}>
          <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#8B5CF6', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ height: '3px', width: '55%', background: '#111', borderRadius: '1px' }} />
              <div style={{ height: '2px', width: '30%', background: '#888', borderRadius: '1px', marginTop: '2px' }} />
            </div>
          </div>
        </div>
        <div style={{ padding: '4px' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ height: '2px', width: '70%', background: '#8B5CF6', borderRadius: '1px', marginBottom: '3px' }} />
              {[1,2,3,4,5].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
              <div style={{ height: '2px', width: '60%', background: '#8B5CF6', borderRadius: '1px', marginBottom: '3px', marginTop: '3px' }} />
              {[1,2,3].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ height: '2px', width: '70%', background: '#8B5CF6', borderRadius: '1px', marginBottom: '3px' }} />
              {[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="template-thumb-canvas" style={{ background: '#ffffff' }}>
      <div style={{ padding: '4px', borderBottom: '1px solid #ddd' }}>
        <div style={{ height: '3px', width: '50%', background: '#333', borderRadius: '1px', marginBottom: '2px' }} />
        <div style={{ height: '2px', width: '30%', background: '#aaa', borderRadius: '1px' }} />
      </div>
      <div style={{ padding: '4px' }}>
        {[1,2,3,4].map(i => <div key={i} style={{ height: '2px', width: '100%', background: '#eee', borderRadius: '1px', marginBottom: '2px' }} />)}
      </div>
    </div>
  );
};

export default TemplateThumbnail;
