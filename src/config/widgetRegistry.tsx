import React from 'react';
import { ResumeBlock, ResumeBlockType, generateId } from '../types';
import { experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, personalInfoBlock, profileBlock, contactBlock, socialLinksBlock, summaryBlock } from '../services/resumeBlocks';
import { SOCIAL_PLATFORMS, getSocialPlatform } from '../config/socialPlatforms';
import { Linkedin, Github, Mail, Globe, Facebook, Instagram, Youtube, Twitter, Music2, MessageCircle, Send, FileText, Code2 } from 'lucide-react';
import { Node } from '../components/editor/BlockRenderers';
import EditableText from '../components/common/EditableText';

export const toDescArray = (desc: any): string[] => {
  if (Array.isArray(desc)) return desc;
  if (typeof desc === 'string' && desc.trim()) return [desc];
  return [];
};

const SOCIAL_ICONS: Record<string, React.ComponentType<{ size?: number; style?: React.CSSProperties }>> = {
  linkedin: Linkedin as any,
  github: Github as any,
  mail: Mail as any,
  globe: Globe as any,
  facebook: Facebook as any,
  instagram: Instagram as any,
  youtube: Youtube as any,
  twitter: Twitter as any,
  music: Music2 as any,
  messagecircle: MessageCircle as any,
  send: Send as any,
  filetext: FileText as any,
  code: Code2 as any,
};

export interface WidgetVariantRenderProps {
  block: ResumeBlock;
  updateBlock: (id: string, patch: Partial<ResumeBlock>) => void;
  updateItemInBlock: (blockId: string, index: number, patch: Record<string, unknown>) => void;
  deleteItemFromBlock: (blockId: string, index: number) => void;
  addItemToBlock: (blockId: string, item: unknown) => void;
  duplicateItemInBlock: (blockId: string, index: number) => void;
  selectedNode: { nodeId: string; nodeType: string; parentBlockId: string } | null;
  selectNode: (nodeId: string, nodeType: string, parentBlockId: string) => void;
  style: React.CSSProperties;
}

export interface WidgetVariant {
  id: string;
  name: string;
  description?: string;
  preview: React.FC<{ label?: string }>;
  render?: React.FC<WidgetVariantRenderProps>;
  hasBuiltInHeading?: boolean;
}

export interface WidgetDefinition {
  type: ResumeBlockType;
  label: string;
  icon: string;
  category: string;
  description?: string;
  defaultVariant: string;
  variants: WidgetVariant[];
  createDefaultBlock: (variantId?: string) => ResumeBlock;
}

export type WidgetCategory = {
  label: string;
  icon: string;
  items: { label: string; icon: string; type: ResumeBlockType; create: (variantId?: string) => any }[];
};

const registry: Record<string, WidgetDefinition> = {};

function register(def: WidgetDefinition) {
  registry[def.type] = def;
}

export function getWidgetDefinition(type: string): WidgetDefinition | undefined {
  return registry[type];
}

export function getWidgetVariant(type: string, variantId: string): WidgetVariant | undefined {
  return registry[type]?.variants.find((v) => v.id === variantId);
}

export function getDefaultVariant(type: string): string {
  return registry[type]?.defaultVariant || '';
}

export function getAllWidgetDefinitions(): WidgetDefinition[] {
  return Object.values(registry);
}

export function getAllWidgetCategories(): WidgetCategory[] {
  const map = new Map<string, WidgetCategory['items']>();
  for (const def of Object.values(registry)) {
    if (!map.has(def.category)) map.set(def.category, []);
    map.get(def.category)!.push({
      label: def.label,
      icon: def.icon,
      type: def.type,
      create: (variantId?: string) => def.createDefaultBlock(variantId),
    });
  }
  return Array.from(map.entries()).map(([label, items]) => ({ label, icon: '', items }));
}

const IconWrap: React.FC<{ icon: string; children: React.ReactNode }> = ({ icon, children }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 14, height: 14, flexShrink: 0, fontSize: 10 }} title={icon}>
    {icon ? String.fromCharCode(parseInt(icon, 16) || 0) : children}
  </span>
);

function P({ label, accent }: { label?: string; accent?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, width: '100%' }}>
      {(label || accent) && <div style={{ fontSize: 8, fontWeight: 700, color: '#6366F1', letterSpacing: 0.5, textTransform: 'uppercase' }}>{label}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, opacity: 0.7 }}>
        <div style={{ height: 4, borderRadius: 2, background: '#cbd5e1', width: '80%' }} />
        <div style={{ height: 4, borderRadius: 2, background: '#e2e8f0', width: '60%' }} />
      </div>
    </div>
  );
}

function TL({ accent }: { accent?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%', position: 'relative', paddingLeft: 8 }}>
      <div style={{ position: 'absolute', left: 2, top: 2, bottom: 2, width: 1, background: '#e2e8f0' }} />
      <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', border: '1.5px solid #C9A961', background: '#fff', flexShrink: 0, marginTop: 2 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ height: 4, borderRadius: 2, background: '#94a3b8', width: '70%' }} />
          <div style={{ height: 3, borderRadius: 2, background: '#e2e8f0', width: '50%' }} />
        </div>
      </div>
    </div>
  );
}

function Bars() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, width: '100%' }}>
      {[0.8, 0.6, 0.9, 0.4].map((w) => (
        <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{ height: 4, borderRadius: 2, background: '#cbd5e1', width: '35%' }} />
          <div style={{ flex: 1, height: 5, borderRadius: 3, background: '#f1f5f9', overflow: 'hidden' }}>
            <div style={{ width: `${w * 100}%`, height: '100%', borderRadius: 3, background: '#6366F1' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Tags() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, width: '100%' }}>
      {['React', 'TypeScript', 'Node.js', 'CSS'].map((t) => (
        <span key={t} style={{ padding: '2px 6px', borderRadius: 3, background: '#e8f3fc', color: '#164d86', fontSize: 8, fontWeight: 600 }}>{t}</span>
      ))}
    </div>
  );
}

function Cards() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, width: '100%' }}>
      {[0, 1].map((i) => (
        <div key={i} style={{ padding: '4px 6px', borderRadius: 3, border: '1px solid #e2e8f0', background: '#fafafa' }}>
          <div style={{ height: 4, borderRadius: 2, background: '#94a3b8', width: `${70 - i * 10}%` }} />
          <div style={{ height: 3, borderRadius: 2, background: '#e2e8f0', width: `${50 - i * 10}%`, marginTop: 2 }} />
        </div>
      ))}
    </div>
  );
}

function Compact() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#64748b' }}>
          <span>Item {i + 1}</span>
          <span>2024</span>
        </div>
      ))}
    </div>
  );
}

function Levels() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, width: '100%' }}>
      {['English', 'Spanish', 'French'].map((l) => (
        <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 8 }}>
          <span style={{ color: '#334155' }}>{l}</span>
          <span style={{ color: '#94a3b8' }}>Fluent</span>
        </div>
      ))}
    </div>
  );
}

function Inline() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, width: '100%', fontSize: 8, color: '#64748b' }}>
      <span>email@example.com</span>
      <span style={{ color: '#e2e8f0' }}>|</span>
      <span>+1 (555) 123-4567</span>
      <span style={{ color: '#e2e8f0' }}>|</span>
      <span>City, State</span>
    </div>
  );
}

function Icons() {
  return (
    <div style={{ display: 'flex', gap: 6, width: '100%' }}>
      {['📧', '📞', '📍'].map((e, i) => (
        <span key={i} style={{ width: 16, height: 16, borderRadius: '50%', background: '#f1f5f9', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 8 }}>
          {e}
        </span>
      ))}
    </div>
  );
}

function Grid() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, width: '100%' }}>
      {['email@example.com', '+1 (555) 123-4567', 'City, State', 'linkedin.com/in/...'].map((v) => (
        <div key={v} style={{ fontSize: 8, color: '#64748b', padding: '2px 4px', background: '#f8fafc', borderRadius: 2 }}>{v}</div>
      ))}
    </div>
  );
}

function SocialIcons() {
  return (
    <div style={{ display: 'flex', gap: 5, width: '100%' }}>
      {['in', 'GH', '🌐'].map((p, i) => (
        <span key={i} style={{ width: 16, height: 16, borderRadius: '50%', border: '1px solid #e2e8f0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 7, fontWeight: 700, color: '#64748b' }}>{p}</span>
      ))}
    </div>
  );
}

function Pills() {
  return (
    <div style={{ display: 'flex', gap: 4, width: '100%', flexWrap: 'wrap' }}>
      {['LinkedIn', 'GitHub', 'Website'].map((p) => (
        <span key={p} style={{ padding: '2px 7px', borderRadius: 999, border: '1px solid #e2e8f0', fontSize: 8, color: '#475569' }}>{p}</span>
      ))}
    </div>
  );
}

function Centered() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, width: '100%' }}>
      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#e2e8f0', marginBottom: 2 }} />
      <div style={{ height: 5, borderRadius: 2, background: '#94a3b8', width: '60%' }} />
      <div style={{ height: 3, borderRadius: 2, background: '#e2e8f0', width: '40%' }} />
    </div>
  );
}

function Minimal() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
      <div style={{ height: 5, borderRadius: 2, background: '#1e293b', width: '70%' }} />
      <div style={{ height: 3, borderRadius: 2, background: '#cbd5e1', width: '45%' }} />
    </div>
  );
}

function ProfileSimple() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
      <div style={{ height: 5, borderRadius: 2, background: '#1e293b', width: '65%' }} />
      <div style={{ height: 3, borderRadius: 2, background: '#cbd5e1', width: '50%' }} />
    </div>
  );
}

function ProfileIconHeading() {
  return (
    <div style={{ display: 'flex', gap: 5, alignItems: 'center', width: '100%' }}>
      <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#6366F1', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 9, fontWeight: 700 }}>?</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        <div style={{ height: 4, borderRadius: 2, background: '#1e293b', width: '70%' }} />
        <div style={{ height: 3, borderRadius: 2, background: '#cbd5e1', width: '45%' }} />
      </div>
    </div>
  );
}

function SummarySimple() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
      <div style={{ height: 3, borderRadius: 2, background: '#cbd5e1', width: '100%' }} />
      <div style={{ height: 3, borderRadius: 2, background: '#f1f5f9', width: '95%' }} />
      <div style={{ height: 3, borderRadius: 2, background: '#f1f5f9', width: '80%' }} />
    </div>
  );
}

function SummaryAccent() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
      <div style={{ height: 3, borderRadius: 2, background: '#C9A961', width: '30%', marginBottom: 1 }} />
      <div style={{ height: 3, borderRadius: 2, background: '#cbd5e1', width: '100%' }} />
      <div style={{ height: 3, borderRadius: 2, background: '#f1f5f9', width: '90%' }} />
    </div>
  );
}

function SocialInline() {
  return (
    <div style={{ display: 'flex', gap: 8, width: '100%', fontSize: 8, color: '#64748b' }}>
      <span>linkedin.com/in/...</span>
      <span style={{ color: '#e2e8f0' }}>|</span>
      <span>github.com/...</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared preview renderer                                            */
/* ------------------------------------------------------------------ */
const SAMPLE_EXPERIENCE = [
  { id: 'p1', position: 'Senior Software Engineer', company: 'Tech Solutions Inc.', location: 'San Francisco, CA', startDate: 'Jan 2023', endDate: 'Present', current: true, description: ['Built scalable web applications.', 'Improved application performance.'] },
  { id: 'p2', position: 'Software Engineer', company: 'Web Creators', location: 'Austin, TX', startDate: '2021', endDate: '2022', current: false, description: ['Developed responsive client sites.', 'Integrated REST APIs.'] },
];
const SAMPLE_EDUCATION = [
  { id: 'e1', institution: 'University of California', degree: 'Bachelor of Technology', field: 'Computer Science', startDate: '2018', endDate: '2022', description: '' },
];
const SAMPLE_SKILLS = [
  { id: 's1', name: 'React', level: 5 },
  { id: 's2', name: 'TypeScript', level: 4 },
  { id: 's3', name: 'Node.js', level: 4 },
];
const SAMPLE_PROJECTS = [
  { id: 'r1', name: 'Resume Builder', description: ['Professional resume builder application.'], technologies: ['React', 'TypeScript', 'Firebase'], url: 'github.com/example/resume-builder' },
];
const SAMPLE_CERTIFICATIONS = [
  { id: 'c1', name: 'AWS Certified Developer', issuer: 'Amazon Web Services', date: '2024', credentialId: 'AWS-DEV-12345' },
];
const SAMPLE_LANGUAGES = [
  { id: 'l1', name: 'English', proficiency: 'Native' },
  { id: 'l2', name: 'Spanish', proficiency: 'Intermediate' },
];
const SAMPLE_CONTACT = { email: 'john@example.com', phone: '+1 555 123 4567', location: 'New York, USA', linkedin: 'linkedin.com/in/johndoe', github: 'github.com/johndoe', website: 'johndoe.dev' };
const SAMPLE_SOCIAL = [
  { id: 'sl1', platform: 'linkedin', label: 'LinkedIn', value: 'linkedin.com/in/johndoe' },
  { id: 'sl2', platform: 'github', label: 'GitHub', value: 'github.com/johndoe' },
];
const SAMPLE_PROFILE = { fullName: 'John Doe', jobTitle: 'Senior Software Engineer', summary: 'Experienced engineer with a passion for building high-quality software.' };
const SAMPLE_SUMMARY = { title: 'Professional Summary', text: 'Experienced engineer with a passion for building high-quality software and leading teams.' };

function makePreviewBlock(type: ResumeBlockType, variantId: string): ResumeBlock {
  const def = getWidgetDefinition(type);
  if (!def) {
    return { id: 'preview', type, content: '', style: {} } as any;
  }
  const v = variantId || getDefaultVariant(type) || '';
  const block = def.createDefaultBlock(v);
  if (type === 'experience') {
    (block as any).content = SAMPLE_EXPERIENCE;
    (block as any).title = 'Experience';
  } else if (type === 'education') {
    (block as any).content = SAMPLE_EDUCATION;
    (block as any).title = 'Education';
  } else if (type === 'skills') {
    (block as any).content = SAMPLE_SKILLS;
    (block as any).title = 'Skills';
  } else if (type === 'projects') {
    (block as any).content = SAMPLE_PROJECTS;
    (block as any).title = 'Projects';
  } else if (type === 'certifications') {
    (block as any).content = SAMPLE_CERTIFICATIONS;
    (block as any).title = 'Certifications';
  } else if (type === 'languages') {
    (block as any).content = SAMPLE_LANGUAGES;
    (block as any).title = 'Languages';
  } else if (type === 'contact') {
    (block as any).content = SAMPLE_CONTACT;
    (block as any).title = 'Contact';
  } else if (type === 'social-links') {
    (block as any).content = SAMPLE_SOCIAL;
    (block as any).title = 'Social Links';
  } else if (type === 'profile') {
    (block as any).content = SAMPLE_PROFILE;
    (block as any).title = 'Profile';
  } else if (type === 'summary') {
    (block as any).content = SAMPLE_SUMMARY;
    (block as any).title = 'Summary';
  } else if (type === 'personal-info') {
    (block as any).content = { fullName: 'John Doe', jobTitle: 'Software Engineer', email: 'john@example.com', phone: '+1 555 123 4567', location: 'New York, USA' };
    (block as any).title = 'Personal Information';
  }
  (block as any).variant = v;
  (block as any).style = { ...(block as any).style, variant: v };
  return block as ResumeBlock;
}

export const WidgetPreview: React.FC<{ type: ResumeBlockType; variantId: string }> = ({ type, variantId }) => {
  const block = makePreviewBlock(type, variantId);
  const def = getWidgetDefinition(type);
  const variant = def?.variants.find((v) => v.id === variantId);
  if (!variant || !variant.render) {
    return (
      <div style={{ fontSize: 10, color: '#64748b', padding: '8px 4px', textAlign: 'center' }}>
        {variant?.name || 'Preview'}
      </div>
    );
  }
  const noop = () => {};
  return (
    <div style={{ 
      pointerEvents: 'none', 
      opacity: 0.9,
      transform: 'scale(0.85)',
      transformOrigin: 'top left',
      width: '110%',
      marginLeft: '-5%'
    }}>
      <variant.render
        block={block}
        updateBlock={noop as any}
        updateItemInBlock={noop as any}
        deleteItemFromBlock={noop as any}
        addItemToBlock={noop as any}
        duplicateItemInBlock={noop as any}
        selectedNode={null}
        selectNode={noop as any}
        style={{}}
      />
    </div>
  );
};

register({
  type: 'experience',
  label: 'Experience',
  icon: '💼',
  category: 'Career',
  description: 'Work history with roles and achievements',
  defaultVariant: 'classic',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Traditional ATS-safe layout with clean typography',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="experience" variantId="classic" />,
      render: ({ block, updateBlock, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, selectedNode, selectNode }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Experience';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        const handleBulletDelete = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== descIndex);
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const handleBulletDuplicate = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const desc = [...toDescArray(currentItem.description)];
          desc.splice(descIndex + 1, 0, desc[descIndex] || '');
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
        };
        const addBullet = (itemIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = [...toDescArray(currentItem.description), 'New bullet'];
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid #e5e7eb', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <div style={{ marginBottom: 4 }}>
                  <EditableField value={item.position || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, position: v })} style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }} />
                  <EditableField value={item.company || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, company: v })} style={{ fontSize: 12.5, color: '#475569', marginTop: 1 }} />
                  {item.location ? <EditableField value={item.location} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, location: v })} style={{ fontSize: 11.5, color: '#64748b', marginTop: 1 }} /> : null}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                  {(item.startDate || item.endDate || item.current) && (
                    <span style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <EditableField value={item.startDate} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600 }} />
                      <span style={{ color: '#94a3b8' }}>–</span>
                      {item.current ? (
                        <EditableField value="Present" onChange={(v) => { const next = v.trim(); if (next && next.toLowerCase() !== 'present') { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: next }); } else if (!next) { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: '' }); } }} style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600 }} />
                      ) : (
                        <EditableField value={item.endDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600 }} />
                      )}
                      <input type="checkbox" checked={!!item.current} onChange={(e) => updateItemInBlock(block.id, idx, { ...item, current: e.target.checked })} style={{ width: 12, height: 12, cursor: 'pointer' }} title="Currently working here" />
                    </span>
                  )}
                </div>
                <ul style={{ paddingLeft: 0, margin: 0, listStyle: 'none' }}>
                  {toDescArray(item.description).map((desc: string, dIdx: number) => (
                    <li key={dIdx} style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.65, display: 'flex', gap: 8, alignItems: 'flex-start', padding: '2px 0' }}>
                      <span style={{ color: '#6366F1', flexShrink: 0, marginTop: 2, fontSize: 10 }}>•</span>
                      <EditableField value={desc} onChange={(v) => { const currentItems = Array.isArray(block.content) ? block.content as any[] : []; const ci = currentItems[idx]; if (ci) { const nd = [...toDescArray(ci.description)]; nd[dIdx] = v; updateItemInBlock(block.id, idx, { ...ci, description: nd }); } }} onDelete={handleBulletDelete(idx, dIdx)} onDuplicate={handleBulletDuplicate(idx, dIdx)} style={{ flex: 1 }} />
                    </li>
                  ))}
                </ul>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addBullet(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 11.5, marginTop: 4, padding: 0, fontWeight: 600 }}>+ Add bullet</button>
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 10, padding: 0, fontWeight: 600 }}>+ Add experience</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'heading',
      name: 'Heading',
      description: 'Strong section heading with editorial divider',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="experience" variantId="heading" />,
      render: ({ block, updateBlock, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, selectedNode, selectNode }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Experience';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        const handleBulletDelete = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== descIndex);
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const handleBulletDuplicate = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const desc = [...toDescArray(currentItem.description)];
          desc.splice(descIndex + 1, 0, desc[descIndex] || '');
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
        };
        const addBullet = (itemIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = [...toDescArray(currentItem.description), 'New bullet'];
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ height: 2, background: '#0f172a', marginBottom: 18, borderRadius: 1 }} />
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px dashed #e5e7eb', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 4 }}>
                  <div style={{ flex: 1 }}>
                    <EditableField value={item.position || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, position: v })} style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }} />
                    <div style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }}>
                      <EditableField value={item.company || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, company: v })} style={{ fontSize: 12.5, color: '#475569' }} />
                      {item.location ? <span style={{ color: '#94a3b8', margin: '0 6px' }}>·</span> : null}
                      {item.location ? <EditableField value={item.location} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, location: v })} style={{ fontSize: 12.5, color: '#64748b' }} /> : null}
                    </div>
                  </div>
                  {(item.startDate || item.endDate || item.current) && (
                    <span style={{ fontSize: 12, color: '#0f172a', fontWeight: 700, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 3, flexShrink: 0, borderBottom: '2px solid #0f172a', paddingBottom: 2 }}>
                      <EditableField value={item.startDate} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} style={{ fontSize: 12, color: '#0f172a', fontWeight: 700 }} />
                      <span style={{ color: '#94a3b8' }}>–</span>
                      {item.current ? (
                        <EditableField value="Present" onChange={(v) => { const next = v.trim(); if (next && next.toLowerCase() !== 'present') { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: next }); } else if (!next) { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: '' }); } }} style={{ fontSize: 12, color: '#0f172a', fontWeight: 700 }} />
                      ) : (
                        <EditableField value={item.endDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} style={{ fontSize: 12, color: '#0f172a', fontWeight: 700 }} />
                      )}
                      <input type="checkbox" checked={!!item.current} onChange={(e) => updateItemInBlock(block.id, idx, { ...item, current: e.target.checked })} style={{ width: 12, height: 12, cursor: 'pointer' }} title="Currently working here" />
                    </span>
                  )}
                </div>
                <ul style={{ paddingLeft: 0, margin: 0, listStyle: 'none' }}>
                  {toDescArray(item.description).map((desc: string, dIdx: number) => (
                    <li key={dIdx} style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.65, display: 'flex', gap: 8, alignItems: 'flex-start', padding: '2px 0' }}>
                      <span style={{ color: '#0f172a', flexShrink: 0, marginTop: 2, fontSize: 10 }}>›</span>
                      <EditableField value={desc} onChange={(v) => { const currentItems = Array.isArray(block.content) ? block.content as any[] : []; const ci = currentItems[idx]; if (ci) { const nd = [...toDescArray(ci.description)]; nd[dIdx] = v; updateItemInBlock(block.id, idx, { ...ci, description: nd }); } }} onDelete={handleBulletDelete(idx, dIdx)} onDuplicate={handleBulletDuplicate(idx, dIdx)} style={{ flex: 1 }} />
                    </li>
                  ))}
                </ul>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addBullet(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 11.5, marginTop: 4, padding: 0, fontWeight: 600 }}>+ Add bullet</button>
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 10, padding: 0, fontWeight: 600 }}>+ Add experience</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'timeline',
      name: 'Timeline',
      description: 'Vertical timeline with date markers',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="experience" variantId="timeline" />,
      render: ({ block, updateBlock, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, selectedNode, selectNode }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Experience';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        const handleBulletDelete = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== descIndex);
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const handleBulletDuplicate = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const desc = [...toDescArray(currentItem.description)];
          desc.splice(descIndex + 1, 0, desc[descIndex] || '');
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
        };
        const addBullet = (itemIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = [...toDescArray(currentItem.description), 'New bullet'];
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ position: 'relative', paddingLeft: 22, marginBottom: 6 }}>
              <div style={{ position: 'absolute', left: 5, top: 4, bottom: 4, width: 2, background: '#e2e8f0' }} />
              {items.map((item, idx) => (
                <div key={item.id || idx} style={{ marginBottom: 16, position: 'relative', paddingRight: 18 }}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  <div style={{ position: 'absolute', left: -17, top: 5, width: 10, height: 10, borderRadius: '50%', border: '2px solid #6366F1', background: '#fff' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 3 }}>
                    <div style={{ flex: 1 }}>
                      <EditableField value={item.position || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, position: v })} style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }} />
                      <div style={{ fontSize: 12, color: '#475569', marginTop: 1 }}>
                        <EditableField value={item.company || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, company: v })} style={{ fontSize: 12, color: '#475569' }} />
                        {item.location ? <span style={{ color: '#94a3b8', margin: '0 5px' }}>·</span> : null}
                        {item.location ? <EditableField value={item.location} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, location: v })} style={{ fontSize: 12, color: '#64748b' }} /> : null}
                      </div>
                    </div>
                    {(item.startDate || item.endDate || item.current) && (
                      <span style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                        <EditableField value={item.startDate} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600 }} />
                        <span style={{ color: '#94a3b8' }}>–</span>
                        {item.current ? (
                          <EditableField value="Present" onChange={(v) => { const next = v.trim(); if (next && next.toLowerCase() !== 'present') { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: next }); } else if (!next) { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: '' }); } }} style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600 }} />
                        ) : (
                          <EditableField value={item.endDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600 }} />
                        )}
                        <input type="checkbox" checked={!!item.current} onChange={(e) => updateItemInBlock(block.id, idx, { ...item, current: e.target.checked })} style={{ width: 12, height: 12, cursor: 'pointer' }} title="Currently working here" />
                      </span>
                    )}
                  </div>
                  <ul style={{ paddingLeft: 0, margin: 0, listStyle: 'none' }}>
                    {toDescArray(item.description).map((desc: string, dIdx: number) => (
                      <li key={dIdx} style={{ fontSize: 12, color: '#334155', lineHeight: 1.6, display: 'flex', gap: 6, alignItems: 'flex-start', padding: '1px 0' }}>
                        <span style={{ color: '#6366F1', flexShrink: 0, marginTop: 2, fontSize: 10 }}>›</span>
                        <EditableField value={desc} onChange={(v) => { const currentItems = Array.isArray(block.content) ? block.content as any[] : []; const ci = currentItems[idx]; if (ci) { const nd = [...toDescArray(ci.description)]; nd[dIdx] = v; updateItemInBlock(block.id, idx, { ...ci, description: nd }); } }} onDelete={handleBulletDelete(idx, dIdx)} onDuplicate={handleBulletDuplicate(idx, dIdx)} style={{ flex: 1 }} />
                      </li>
                    ))}
                  </ul>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addBullet(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 11.5, marginTop: 3, padding: 0, fontWeight: 600 }}>+ Add bullet</button>
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0, fontWeight: 600 }}>+ Add experience</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'premium',
      name: 'Premium',
      description: 'Card-based editorial layout with refined spacing',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="experience" variantId="premium" />,
      render: ({ block, updateBlock, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, selectedNode, selectNode }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Experience';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        const handleBulletDelete = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== descIndex);
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const handleBulletDuplicate = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const desc = [...toDescArray(currentItem.description)];
          desc.splice(descIndex + 1, 0, desc[descIndex] || '');
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
        };
        const addBullet = (itemIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = [...toDescArray(currentItem.description), 'New bullet'];
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 14, padding: 18, borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 10, right: 8, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 6 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#6366F1', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 4 }}>
                      {(item.startDate || '') + (item.startDate && (item.endDate || item.current) ? ' – ' : '') + (item.current ? 'Present' : (item.endDate || ''))}
                    </div>
                    <EditableField value={item.position || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, position: v })} style={{ fontSize: 14.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }} />
                    <EditableField value={item.company || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, company: v })} style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }} />
                    {item.location ? <EditableField value={item.location} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, location: v })} style={{ fontSize: 12, color: '#64748b', marginTop: 1 }} /> : null}
                  </div>
                  {(item.startDate || item.endDate || item.current) && (
                    <span style={{ fontSize: 11, color: '#64748b', fontWeight: 700, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 2, flexShrink: 0, background: '#fff', padding: '2px 8px', borderRadius: 4, border: '1px solid #e2e8f0' }}>
                      <EditableField value={item.startDate} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }} />
                      <span style={{ color: '#cbd5e1' }}>–</span>
                      {item.current ? (
                        <EditableField value="Present" onChange={(v) => { const next = v.trim(); if (next && next.toLowerCase() !== 'present') { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: next }); } else if (!next) { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: '' }); } }} style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }} />
                      ) : (
                        <EditableField value={item.endDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }} />
                      )}
                      <input type="checkbox" checked={!!item.current} onChange={(e) => updateItemInBlock(block.id, idx, { ...item, current: e.target.checked })} style={{ width: 12, height: 12, cursor: 'pointer' }} title="Currently working here" />
                    </span>
                  )}
                </div>
                <ul style={{ paddingLeft: 0, margin: 0, listStyle: 'none' }}>
                  {toDescArray(item.description).map((desc: string, dIdx: number) => (
                    <li key={dIdx} style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.65, display: 'flex', gap: 8, alignItems: 'flex-start', padding: '2px 0' }}>
                      <span style={{ color: '#6366F1', flexShrink: 0, marginTop: 2, fontSize: 11 }}>›</span>
                      <EditableField value={desc} onChange={(v) => { const currentItems = Array.isArray(block.content) ? block.content as any[] : []; const ci = currentItems[idx]; if (ci) { const nd = [...toDescArray(ci.description)]; nd[dIdx] = v; updateItemInBlock(block.id, idx, { ...ci, description: nd }); } }} onDelete={handleBulletDelete(idx, dIdx)} onDuplicate={handleBulletDuplicate(idx, dIdx)} style={{ flex: 1 }} />
                    </li>
                  ))}
                </ul>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addBullet(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 11.5, marginTop: 4, padding: 0, fontWeight: 600 }}>+ Add bullet</button>
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 10, padding: 0, fontWeight: 600 }}>+ Add experience</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'compact',
      name: 'Compact',
      description: 'Dense space-efficient layout for one-page resumes',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="experience" variantId="compact" />,
      render: ({ block, updateBlock, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, selectedNode, selectNode }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Experience';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        const handleBulletDelete = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== descIndex);
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const handleBulletDuplicate = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const desc = [...toDescArray(currentItem.description)];
          desc.splice(descIndex + 1, 0, desc[descIndex] || '');
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
        };
        const addBullet = (itemIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = [...toDescArray(currentItem.description), 'New bullet'];
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 8, paddingBottom: 8, borderBottom: '1px solid #f1f5f9', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, marginBottom: 2, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
                    <EditableField value={item.position || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, position: v })} style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a' }} />
                    <span style={{ color: '#cbd5e1' }}>|</span>
                    <EditableField value={item.company || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, company: v })} style={{ fontSize: 12, color: '#475569' }} />
                    {item.location ? <span style={{ color: '#cbd5e1' }}>|</span> : null}
                    {item.location ? <EditableField value={item.location} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, location: v })} style={{ fontSize: 12, color: '#64748b' }} /> : null}
                  </div>
                  {(item.startDate || item.endDate || item.current) && (
                    <span style={{ fontSize: 11, color: '#64748b', fontWeight: 700, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                      <EditableField value={item.startDate} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }} />
                      <span style={{ color: '#cbd5e1' }}>–</span>
                      {item.current ? (
                        <EditableField value="Present" onChange={(v) => { const next = v.trim(); if (next && next.toLowerCase() !== 'present') { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: next }); } else if (!next) { updateItemInBlock(block.id, idx, { ...item, current: false, endDate: '' }); } }} style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }} />
                      ) : (
                        <EditableField value={item.endDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }} />
                      )}
                      <input type="checkbox" checked={!!item.current} onChange={(e) => updateItemInBlock(block.id, idx, { ...item, current: e.target.checked })} style={{ width: 11, height: 11, cursor: 'pointer' }} title="Currently working here" />
                    </span>
                  )}
                </div>
                <ul style={{ paddingLeft: 0, margin: 0, listStyle: 'none' }}>
                  {toDescArray(item.description).map((desc: string, dIdx: number) => (
                    <li key={dIdx} style={{ fontSize: 12, color: '#334155', lineHeight: 1.6, display: 'flex', gap: 6, alignItems: 'flex-start', padding: '1px 0' }}>
                      <span style={{ color: '#cbd5e1', flexShrink: 0, marginTop: 2, fontSize: 9 }}>•</span>
                      <EditableField value={desc} onChange={(v) => { const currentItems = Array.isArray(block.content) ? block.content as any[] : []; const ci = currentItems[idx]; if (ci) { const nd = [...toDescArray(ci.description)]; nd[dIdx] = v; updateItemInBlock(block.id, idx, { ...ci, description: nd }); } }} onDelete={handleBulletDelete(idx, dIdx)} onDuplicate={handleBulletDuplicate(idx, dIdx)} style={{ flex: 1 }} />
                    </li>
                  ))}
                </ul>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addBullet(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 11, marginTop: 2, padding: 0, fontWeight: 600 }}>+ Add bullet</button>
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0, fontWeight: 600 }}>+ Add experience</button>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'classic';
    const b = experienceBlock([{ id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] }]);
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'education',
  label: 'Education',
  icon: '🎓',
  category: 'Career',
  description: 'Academic background and qualifications',
  defaultVariant: 'classic',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Traditional education entries with clean typography',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="education" variantId="classic" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Education';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid #e5e7eb', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <EditableField value={item.degree || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, degree: v })} style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }} />
                <EditableField value={item.institution || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, institution: v })} style={{ fontSize: 12, color: '#475569', marginTop: 2 }} />
                {item.field ? <EditableField value={item.field} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, field: v })} style={{ fontSize: 11.5, color: '#64748b', marginTop: 1 }} /> : null}
                {(item.startDate || item.endDate) && (
                  <span style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600, marginTop: 3, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <EditableField value={item.startDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600 }} />
                    <span style={{ color: '#94a3b8' }}>–</span>
                    <EditableField value={item.endDate || 'Present'} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} style={{ fontSize: 11.5, color: '#6366F1', fontWeight: 600 }} />
                  </span>
                )}
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}>+ Add education</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'heading',
      name: 'Heading',
      description: 'Strong section heading with editorial divider',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="education" variantId="heading" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Education';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ height: 2, background: '#0f172a', marginBottom: 16, borderRadius: 1 }} />
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: '1px dashed #e5e7eb', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <EditableField value={item.degree || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, degree: v })} style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }} />
                <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                  <EditableField value={item.institution || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, institution: v })} style={{ fontSize: 12, color: '#475569' }} />
                  {item.field ? <span style={{ color: '#94a3b8', margin: '0 5px' }}>·</span> : null}
                  {item.field ? <EditableField value={item.field} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, field: v })} style={{ fontSize: 12, color: '#64748b' }} /> : null}
                </div>
                {(item.startDate || item.endDate) && (
                  <span style={{ fontSize: 12, color: '#0f172a', fontWeight: 700, marginTop: 3, display: 'inline-flex', alignItems: 'center', gap: 4, borderBottom: '2px solid #0f172a', paddingBottom: 1 }}>
                    <EditableField value={item.startDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} style={{ fontSize: 12, color: '#0f172a', fontWeight: 700 }} />
                    <span style={{ color: '#94a3b8' }}>–</span>
                    <EditableField value={item.endDate || 'Present'} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} style={{ fontSize: 12, color: '#0f172a', fontWeight: 700 }} />
                  </span>
                )}
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}>+ Add education</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'timeline',
      name: 'Timeline',
      description: 'Vertical academic timeline with markers',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="education" variantId="timeline" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Education';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ position: 'relative', paddingLeft: 20, marginBottom: 4 }}>
              <div style={{ position: 'absolute', left: 5, top: 4, bottom: 4, width: 1.5, background: '#e2e8f0' }} />
              {items.map((item, idx) => (
                <div key={item.id || idx} style={{ marginBottom: 14, position: 'relative', paddingRight: 18 }}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  <div style={{ position: 'absolute', left: -16, top: 4, width: 9, height: 9, borderRadius: '50%', border: '2px solid #6366F1', background: '#fff' }} />
                  <EditableField value={item.degree || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, degree: v })} style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }} />
                  <EditableField value={item.institution || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, institution: v })} style={{ fontSize: 11.5, color: '#475569', marginTop: 1 }} />
                  {(item.startDate || item.endDate) && (
                    <span style={{ fontSize: 11, color: '#6366F1', fontWeight: 600, marginTop: 2, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <EditableField value={item.startDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} style={{ fontSize: 11, color: '#6366F1', fontWeight: 600 }} />
                      <span style={{ color: '#94a3b8' }}>–</span>
                      <EditableField value={item.endDate || 'Present'} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} style={{ fontSize: 11, color: '#6366F1', fontWeight: 600 }} />
                    </span>
                  )}
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add education</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'premium',
      name: 'Premium',
      description: 'Elegant card-based education layout',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="education" variantId="premium" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Education';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 12, padding: 16, borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 10, right: 8, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#6366F1', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 4 }}>
                  {(item.startDate || '') + (item.startDate && item.endDate ? ' – ' : '') + (item.endDate || '')}
                </div>
                <EditableField value={item.degree || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, degree: v })} style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }} />
                <EditableField value={item.institution || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, institution: v })} style={{ fontSize: 12.5, color: '#475569', marginTop: 2 }} />
                {item.field ? <EditableField value={item.field} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, field: v })} style={{ fontSize: 12, color: '#64748b', marginTop: 1 }} /> : null}
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 8, padding: 0 }}>+ Add education</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'compact',
      name: 'Compact',
      description: 'Dense two-line education layout',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="education" variantId="compact" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Education';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 6, paddingBottom: 6, borderBottom: '1px solid #f1f5f9', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
                    <EditableField value={item.degree || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, degree: v })} style={{ fontSize: 12.5, fontWeight: 700, color: '#0f172a' }} />
                    <span style={{ color: '#cbd5e1' }}>|</span>
                    <EditableField value={item.institution || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, institution: v })} style={{ fontSize: 12, color: '#475569' }} />
                  </div>
                  {(item.startDate || item.endDate) && (
                    <span style={{ fontSize: 11, color: '#64748b', fontWeight: 700, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                      <EditableField value={item.startDate || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, startDate: v })} style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }} />
                      <span style={{ color: '#cbd5e1' }}>–</span>
                      <EditableField value={item.endDate || 'Present'} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, endDate: v })} style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }} />
                    </span>
                  )}
                </div>
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add education</button>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'classic';
    const b = educationBlock([{ id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' }]);
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'skills',
  label: 'Skills',
  icon: '🔧',
  category: 'Career',
  description: 'Technical and professional skills',
  defaultVariant: 'tags',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Original working design with full editor support',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="skills" variantId="classic" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Skills';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {items.map((item, idx) => (
                 <div key={item.id || idx} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 0', borderBottom: '1px solid #f1f5f9', position: 'relative' }}>
                  <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 12, color: '#333' }} />
                  <input className="editor-only" type="range" min="0" max="5" value={item.level ?? 0} onChange={(e) => updateItemInBlock(block.id, idx, { ...item, level: parseInt(e.target.value, 10) })} style={{ width: 100 }} />
                  <span style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', display: 'inline-flex', gap: 2 }}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={duplicateItem(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Duplicate">❐</button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  </span>
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('skill'), name: 'Skill Name', level: 3 };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add skill</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'bars',
      name: 'Progress Bars',
      preview: () => <WidgetPreview type="skills" variantId="bars" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Skills';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.map((item, idx) => {
                const level = item.level ?? 3;
                const pct = Math.round((level / 5) * 100);
                return (
                  <div key={item.id || idx} style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative' }}>
                    <div style={{ width: 110, fontSize: 12, color: '#0f172a', fontWeight: 500, flexShrink: 0 }}>
                      <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} />
                    </div>
                    <div style={{ flex: 1, height: 8, borderRadius: 4, background: '#e2e8f0', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 4, background: '#6366F1' }} />
                    </div>
                    <div style={{ width: 28, fontSize: 11, color: '#64748b', textAlign: 'right' }}>{pct}%</div>
                    <span style={{ position: 'absolute', right: -20, top: '50%', transform: 'translateY(-50%)', display: 'inline-flex', gap: 2 }}>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={duplicateItem(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Duplicate">❐</button>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                    </span>
                  </div>
                );
              })}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('skill'), name: 'Skill Name', level: 3 };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add skill</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'tags',
      name: 'Tags',
      preview: () => <WidgetPreview type="skills" variantId="tags" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Skills';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {items.map((item, idx) => (
                <span key={item.id || idx} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999, background: '#e8f3fc', color: '#164d86', fontSize: 12, fontWeight: 600, position: 'relative' }}>
                  <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ color: '#164d86', fontSize: 12, fontWeight: 600 }} />
                  <span style={{ display: 'inline-flex', gap: 2, marginLeft: 2 }}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={duplicateItem(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Duplicate">❐</button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  </span>
                </span>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('skill'), name: 'Skill Name', level: 3 };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add skill</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'compact',
      name: 'Compact',
      preview: () => <WidgetPreview type="skills" variantId="compact" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Skills';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {items.map((item, idx) => (
                 <div key={item.id || idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 12, color: '#333' }} />
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 8 }}>
                    <input className="editor-only" type="range" min="0" max="5" value={item.level ?? 0} onChange={(e) => updateItemInBlock(block.id, idx, { ...item, level: parseInt(e.target.value, 10) })} style={{ width: 80 }} />
                    <span style={{ fontSize: 11, color: '#64748b', width: 20, textAlign: 'right' }}>{item.level ?? 0}/5</span>
                  </span>
                  <span style={{ display: 'inline-flex', gap: 2, marginLeft: 6 }}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={duplicateItem(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Duplicate">❐</button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  </span>
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('skill'), name: 'Skill Name', level: 3 };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add skill</button>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'tags';
    const b = skillsBlock([{ id: generateId('skill'), name: 'Skill Name', level: 3 }]);
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'projects',
  label: 'Projects',
  icon: '📁',
  category: 'Career',
  description: 'Project portfolio and case studies',
  defaultVariant: 'simple-list',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Refined list with avatar icon and inline controls',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="projects" variantId="classic" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Projects';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const handleBulletDelete = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== descIndex);
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const handleBulletDuplicate = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const desc = [...toDescArray(currentItem.description)];
          desc.splice(descIndex + 1, 0, desc[descIndex] || '');
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
        };
        const addBullet = (itemIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = [...toDescArray(currentItem.description), 'New bullet'];
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {items.map((item, idx) => (
                <div key={item.id || idx} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', position: 'relative', paddingRight: 28 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: '#6366F1', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, flexShrink: 0, letterSpacing: 0.5 }}>
                    {(item.name || 'P').slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }} />
                      {item.url ? <span style={{ fontSize: 11, color: '#6366F1', background: '#eef2ff', padding: '2px 8px', borderRadius: 999, whiteSpace: 'nowrap' }}>{item.url}</span> : null}
                    </div>
                    <ul style={{ paddingLeft: 0, margin: '4px 0 0', listStyle: 'none' }}>
                      {toDescArray(item.description).map((desc: string, dIdx: number) => (
                        <li key={dIdx} style={{ fontSize: 12, color: '#475569', lineHeight: 1.6, display: 'flex', gap: 6, alignItems: 'center', padding: '2px 0', borderRadius: 4, transition: 'background 0.15s' }}>
                          <span style={{ color: '#6366F1', flexShrink: 0 }}>•</span>
                          <EditableField value={desc} onChange={(v) => { const newDesc = [...toDescArray(item.description)]; newDesc[dIdx] = v; updateItemInBlock(block.id, idx, { ...item, description: newDesc }); }} style={{ flex: 1, minWidth: 0 }} />
                          <span style={{ display: 'inline-flex', gap: 2, marginLeft: 2, flexShrink: 0, opacity: 0.7, transition: 'opacity 0.15s' }}>
                            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleBulletDuplicate(idx, dIdx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: '0 2px', lineHeight: 1, borderRadius: 3 }} title="Duplicate line">❐</button>
                            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleBulletDelete(idx, dIdx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: '0 2px', lineHeight: 1, borderRadius: 3 }} title="Delete line">×</button>
                          </span>
                        </li>
                      ))}
                    </ul>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addBullet(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 11, marginTop: 2, padding: 0 }}>+ Add bullet</button>
                  </div>
                  <span style={{ position: 'absolute', top: 2, right: 0, display: 'inline-flex', gap: 3 }}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={duplicateItem(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Duplicate">❐</button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  </span>
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('proj'), name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 10, padding: 0 }}>+ Add project</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'heading',
      name: 'Heading',
      description: 'Bold title rows with left accent and chevron',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="projects" variantId="heading" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Projects';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const handleBulletDelete = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== descIndex);
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const handleBulletDuplicate = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const desc = [...toDescArray(currentItem.description)];
          desc.splice(descIndex + 1, 0, desc[descIndex] || '');
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
        };
        const addBullet = (itemIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = [...toDescArray(currentItem.description), 'New bullet'];
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.map((item, idx) => (
                <div key={item.id || idx} style={{ borderLeft: '3px solid #6366F1', paddingLeft: 12, position: 'relative', paddingRight: 28 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                    <div style={{ flex: 1 }}>
                      <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }} />
                      {item.url ? <div style={{ fontSize: 12, color: '#6366F1', marginTop: 1 }}>{item.url}</div> : null}
                      <ul style={{ paddingLeft: 0, margin: '3px 0 0', listStyle: 'none' }}>
                        {toDescArray(item.description).map((desc: string, dIdx: number) => (
                          <li key={dIdx} style={{ fontSize: 12, color: '#334155', lineHeight: 1.6, display: 'flex', gap: 6, alignItems: 'center', padding: '2px 0', borderRadius: 4, transition: 'background 0.15s' }}>
                            <span style={{ color: '#6366F1', flexShrink: 0 }}>›</span>
                            <EditableField value={desc} onChange={(v) => { const newDesc = [...toDescArray(item.description)]; newDesc[dIdx] = v; updateItemInBlock(block.id, idx, { ...item, description: newDesc }); }} style={{ flex: 1, minWidth: 0 }} />
                            <span style={{ display: 'inline-flex', gap: 2, marginLeft: 2, flexShrink: 0, opacity: 0.7, transition: 'opacity 0.15s' }}>
                              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleBulletDuplicate(idx, dIdx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: '0 2px', lineHeight: 1, borderRadius: 3 }} title="Duplicate line">❐</button>
                              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleBulletDelete(idx, dIdx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: '0 2px', lineHeight: 1, borderRadius: 3 }} title="Delete line">×</button>
                            </span>
                          </li>
                        ))}
                      </ul>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addBullet(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 11, marginTop: 2, padding: 0 }}>+ Add bullet</button>
                    </div>
                    <span style={{ color: '#6366F1', fontSize: 14, flexShrink: 0 }}>↗</span>
                  </div>
                  <span style={{ position: 'absolute', top: 0, right: 0, display: 'inline-flex', gap: 3 }}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={duplicateItem(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Duplicate">❐</button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  </span>
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('proj'), name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 10, padding: 0 }}>+ Add project</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'simple-list',
      name: 'Simple List',
      preview: () => <WidgetPreview type="projects" variantId="simple-list" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Projects';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const handleBulletDelete = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== descIndex);
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const handleBulletDuplicate = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const desc = [...toDescArray(currentItem.description)];
          desc.splice(descIndex + 1, 0, desc[descIndex] || '');
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
        };
        const addBullet = (itemIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = [...toDescArray(currentItem.description), 'New bullet'];
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {items.map((item, idx) => (
                <div key={item.id || idx} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 10px', borderRadius: 6, border: '1px solid #f1f5f9', background: '#fff', position: 'relative', paddingRight: 28 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366F1', marginTop: 7, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }} />
                    {item.url ? <div style={{ fontSize: 12, color: '#6366F1', marginTop: 1 }}>{item.url}</div> : null}
                    <ul style={{ paddingLeft: 0, margin: '3px 0 0', listStyle: 'none' }}>
                       {toDescArray(item.description).map((desc: string, dIdx: number) => (
                         <li key={dIdx} style={{ fontSize: 12, color: '#475569', lineHeight: 1.6, display: 'flex', gap: 6, alignItems: 'center', padding: '2px 0', borderRadius: 4, transition: 'background 0.15s' }}>
                           <span style={{ color: '#94a3b8', flexShrink: 0 }}>•</span>
                           <EditableField value={desc} onChange={(v) => { const newDesc = [...toDescArray(item.description)]; newDesc[dIdx] = v; updateItemInBlock(block.id, idx, { ...item, description: newDesc }); }} style={{ flex: 1, minWidth: 0 }} />
                          <span style={{ display: 'inline-flex', gap: 2, marginLeft: 2, flexShrink: 0, opacity: 0.7, transition: 'opacity 0.15s' }}>
                            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleBulletDuplicate(idx, dIdx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: '0 2px', lineHeight: 1, borderRadius: 3 }} title="Duplicate line">❐</button>
                            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleBulletDelete(idx, dIdx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: '0 2px', lineHeight: 1, borderRadius: 3 }} title="Delete line">×</button>
                          </span>
                        </li>
                      ))}
                    </ul>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addBullet(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 11, marginTop: 2, padding: 0 }}>+ Add bullet</button>
                  </div>
                  <span style={{ position: 'absolute', top: 6, right: 6, display: 'inline-flex', gap: 3 }}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={duplicateItem(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Duplicate">❐</button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  </span>
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('proj'), name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 10, padding: 0 }}>+ Add project</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'cards',
      name: 'Cards',
      preview: () => <WidgetPreview type="projects" variantId="cards" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Projects';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const handleBulletDelete = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = toDescArray(currentItem.description).filter((_: any, i: number) => i !== descIndex);
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const handleBulletDuplicate = (itemIndex: number, descIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const desc = [...toDescArray(currentItem.description)];
          desc.splice(descIndex + 1, 0, desc[descIndex] || '');
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: desc });
        };
        const addBullet = (itemIndex: number) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          const currentItem = currentItems[itemIndex];
          if (!currentItem) return;
          const newDesc = [...toDescArray(currentItem.description), 'New bullet'];
          updateItemInBlock(block.id, itemIndex, { ...currentItem, description: newDesc });
        };
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              {items.map((item, idx) => (
                <div key={item.id || idx} style={{ padding: '14px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', display: 'flex', flexDirection: 'column', gap: 6, position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 6, background: '#6366F1', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                      {(item.name || 'P').slice(0, 2).toUpperCase()}
                    </div>
                    <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', flex: 1, minWidth: 0 }} />
                  </div>
                  {item.technologies && item.technologies.length > 0 ? (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {item.technologies.slice(0, 3).map((tech: string, tIdx: number) => (
                        <span key={tIdx} style={{ fontSize: 10, color: '#6366F1', background: '#eef2ff', padding: '2px 8px', borderRadius: 999 }}>{tech}</span>
                      ))}
                    </div>
                  ) : null}
                  <ul style={{ paddingLeft: 0, margin: 0, listStyle: 'none' }}>
                     {toDescArray(item.description).map((desc: string, dIdx: number) => (
                       <li key={dIdx} style={{ fontSize: 11.5, color: '#475569', lineHeight: 1.6, display: 'flex', gap: 6, alignItems: 'center', padding: '2px 0', borderRadius: 4, transition: 'background 0.15s' }}>
                         <span style={{ color: '#94a3b8', flexShrink: 0 }}>•</span>
                         <EditableField value={desc} onChange={(v) => { const newDesc = [...toDescArray(item.description)]; newDesc[dIdx] = v; updateItemInBlock(block.id, idx, { ...item, description: newDesc }); }} style={{ flex: 1, minWidth: 0 }} />
                        <span style={{ display: 'inline-flex', gap: 2, marginLeft: 2, flexShrink: 0, opacity: 0.7, transition: 'opacity 0.15s' }}>
                          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleBulletDuplicate(idx, dIdx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: '0 2px', lineHeight: 1, borderRadius: 3 }} title="Duplicate line">❐</button>
                          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleBulletDelete(idx, dIdx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: '0 2px', lineHeight: 1, borderRadius: 3 }} title="Delete line">×</button>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={addBullet(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 11, marginTop: 2, padding: 0, alignSelf: 'flex-start' }}>+ Add bullet</button>
                  <span style={{ position: 'absolute', top: 6, right: 6, display: 'inline-flex', gap: 3 }}>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={duplicateItem(idx)} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Duplicate">❐</button>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  </span>
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('proj'), name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 10, padding: 0 }}>+ Add project</button>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'simple-list';
    const b = projectsBlock([{ id: generateId('proj'), name: 'Project Name', description: ['Describe your project, technologies used, and results here.'], technologies: [], url: '' }]);
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'certifications',
  label: 'Certifications',
  icon: '🏆',
  category: 'Career',
  description: 'Professional certifications and credentials',
  defaultVariant: 'simple',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Original working design with full editor support',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="certifications" variantId="classic" />,
    },
    {
      id: 'simple',
      name: 'Simple',
      preview: () => <WidgetPreview type="certifications" variantId="simple" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Certifications';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 6, fontSize: 12, color: '#333', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 12, color: '#333' }} />
                <span style={{ color: '#888' }}> — </span>
                <EditableField value={item.issuer || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, issuer: v })} style={{ fontSize: 12, color: '#888' }} />
                {item.date ? <><span style={{ color: '#888' }}> </span><EditableField value={item.date} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, date: v })} style={{ fontSize: 12, color: '#888' }} /></> : null}
                {item.credentialId ? <><span style={{ color: '#666' }}> (</span><EditableField value={item.credentialId} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, credentialId: v })} style={{ fontSize: 12, color: '#666' }} /><span style={{ color: '#666' }}>)</span></> : null}
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('cert'), name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add certification</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'cards',
      name: 'Cards',
      preview: () => <WidgetPreview type="certifications" variantId="cards" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Certifications';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              {items.map((item, idx) => (
                <div key={item.id || idx} style={{ padding: '8px 10px', borderRadius: 4, border: '1px solid #e2e8f0', background: '#fafafa', position: 'relative' }}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: 4, right: 4, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 12, fontWeight: 600, color: '#0f172a' }} />
                  {item.issuer ? <EditableField value={item.issuer} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, issuer: v })} style={{ fontSize: 11, color: '#64748b', marginTop: 1 }} /> : null}
                  {item.date ? <EditableField value={item.date} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, date: v })} style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }} /> : null}
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('cert'), name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add certification</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'compact',
      name: 'Compact',
      preview: () => <Compact />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Certifications';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {items.map((item, idx) => (
                <div key={item.id || idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, padding: '2px 0', position: 'relative', paddingRight: 18 }}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 11, color: '#334155', flex: 1 }} />
                  {item.date ? <EditableField value={item.date} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, date: v })} style={{ fontSize: 10, color: '#94a3b8', whiteSpace: 'nowrap' }} /> : null}
                </div>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('cert'), name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add certification</button>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'simple';
    const b = certificationsBlock([{ id: generateId('cert'), name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' }]);
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'languages',
  label: 'Languages',
  icon: '🌐',
  category: 'Career',
  description: 'Language proficiency',
  defaultVariant: 'simple',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Original working design with full editor support',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="languages" variantId="classic" />,
    },
    {
      id: 'simple',
      name: 'Simple',
      preview: () => <WidgetPreview type="languages" variantId="simple" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Languages';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 12, color: '#333', flex: 1 }} />
                <EditableField value={item.proficiency || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, proficiency: v })} style={{ fontSize: 12, color: '#888' }} />
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('lang'), name: 'Language', proficiency: 'Fluent' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add language</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'bars',
      name: 'Progress Bars',
      preview: () => <WidgetPreview type="languages" variantId="bars" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Languages';
        const profMap: Record<string, number> = { Beginner: 1, Elementary: 2, Intermediate: 3, Advanced: 4, Fluent: 5, Native: 5 };
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {items.map((item, idx) => {
                const level = profMap[item.proficiency || ''] || 3;
                const pct = Math.round((level / 5) * 100);
                return (
                  <div key={item.id || idx} style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
                    <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 12, color: '#0f172a', fontWeight: 500, width: 80, flexShrink: 0 }} />
                    <div style={{ flex: 1, height: 6, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', borderRadius: 999, background: '#6366F1' }} />
                    </div>
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1, flexShrink: 0 }} title="Delete">×</button>
                  </div>
                );
              })}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('lang'), name: 'Language', proficiency: 'Fluent' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add language</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'levels',
      name: 'Levels',
      preview: () => <Levels />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Languages';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            {items.map((item, idx) => (
              <div key={item.id || idx} style={{ marginBottom: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid #f1f5f9', position: 'relative', paddingRight: 18 }}>
                <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(idx)} style={{ position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                <EditableField value={item.name || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, name: v })} style={{ fontSize: 12, color: '#334155', flex: 1 }} />
                <EditableField value={item.proficiency || ''} onChange={(v) => updateItemInBlock(block.id, idx, { ...item, proficiency: v })} style={{ fontSize: 12, color: '#94a3b8' }} />
              </div>
            ))}
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('lang'), name: 'Language', proficiency: 'Fluent' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add language</button>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'simple';
    const b = languagesBlock([{ id: generateId('lang'), name: 'Language', proficiency: 'Fluent' }]);
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'contact',
  label: 'Contact',
  icon: '📧',
  category: 'Personal',
  description: 'Contact information block',
  defaultVariant: 'inline',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Original working design with full editor support',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="contact" variantId="classic" />,
    },
    {
      id: 'inline',
      name: 'Inline',
      preview: () => <Inline />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        const title = (block as any).title || 'Contact Information';
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 12, color: '#526878' }}>
              {(['phone', 'email', 'location', 'linkedin', 'github', 'website'] as const).map((key) => data[key] ? (
                <span key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <EditableField value={data[key]} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, [key]: v } })} style={{ fontSize: 12, color: '#526878' }} />
                </span>
              ) : null)}
            </div>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'icons',
      name: 'Icons',
      preview: () => <Icons />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        const title = (block as any).title || 'Contact Information';
        const icons: Record<string, string> = { phone: '📞', email: '✉', location: '📍', linkedin: 'in', github: 'GH', website: '🌐' };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'grid', gap: 5, fontSize: 12, color: '#526878' }}>
              {(['phone', 'email', 'location', 'linkedin', 'github', 'website'] as const).map((key) => data[key] ? (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ flexShrink: 0, fontSize: 12 }}>{icons[key] || '•'}</span>
                  <EditableField value={data[key]} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, [key]: v } })} style={{ fontSize: 12, color: '#526878' }} />
                </div>
              ) : null)}
            </div>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'grid',
      name: 'Grid',
      preview: () => <Grid />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        const title = (block as any).title || 'Contact Information';
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
              {(['phone', 'email', 'location', 'linkedin', 'github', 'website'] as const).map((key) => data[key] ? (
                <div key={key} style={{ fontSize: 12, color: '#526878', padding: '3px 6px', background: '#f8fafc', borderRadius: 2, overflowWrap: 'anywhere' }}>
                  <EditableField value={data[key]} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, [key]: v } })} style={{ fontSize: 12, color: '#526878' }} />
                </div>
              ) : null)}
            </div>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'inline';
    const b = contactBlock({ email: 'email@example.com', phone: '+1 (555) 123-4567', location: 'City, State' });
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'social-links',
  label: 'Social Links',
  icon: '🔗',
  category: 'Personal',
  description: 'Social media and profile links',
  defaultVariant: 'icons',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Original working design with full editor support',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="social-links" variantId="classic" />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Social Links';
        const renderPlatformIcon = (platformId: string) => {
          const platform = getSocialPlatform(platformId);
          if (!platform) return null;
          const IconComponent = SOCIAL_ICONS[platform.icon];
          if (IconComponent) return <IconComponent size={14} style={{ flexShrink: 0 }} />;
          return null;
        };
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'grid', gap: 6, fontSize: 12, color: '#526878' }}>
              {items.map((item: any, index: number) => (
                <span key={item.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, position: 'relative', paddingRight: 16 }}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(index)} style={{ position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  <span style={{ width: 14, height: 14, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#526878' }}>
                    {renderPlatformIcon(item.platform)}
                  </span>
                  <EditableField value={item.value} onChange={(v) => updateItemInBlock(block.id, index, { ...item, value: v })} style={{ fontSize: 12, color: '#526878' }} />
                </span>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('sl'), platform: 'linkedin', value: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add social link</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'icons',
      name: 'Icons',
      preview: () => <SocialIcons />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Social Links';
        const renderPlatformIcon = (platformId: string) => {
          const platform = getSocialPlatform(platformId);
          if (!platform) return null;
          const IconComponent = (SOCIAL_ICONS as Record<string, React.ComponentType<{ size?: number; style?: React.CSSProperties }>>)[platform.icon];
          if (IconComponent) return <IconComponent size={14} style={{ flexShrink: 0 }} />;
          return null;
        };
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', gap: 6, fontSize: 12, color: '#526878', flexWrap: 'wrap' }}>
              {items.map((item: any, index: number) => (
                <span key={item.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, position: 'relative', paddingRight: 16 }}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(index)} style={{ position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  <span style={{ width: 14, height: 14, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#526878' }}>
                    {renderPlatformIcon(item.platform)}
                  </span>
                  <EditableField value={item.value} onChange={(v) => updateItemInBlock(block.id, index, { ...item, value: v })} style={{ fontSize: 12, color: '#526878' }} />
                </span>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('sl'), platform: 'linkedin', value: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add social link</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'inline',
      name: 'Inline',
      preview: () => <SocialInline />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Social Links';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 12, color: '#526878' }}>
              {items.map((item: any, index: number) => (
                <span key={item.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, position: 'relative', paddingRight: 16 }}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(index)} style={{ position: 'absolute', top: '50%', right: 0, transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  <EditableField value={item.value} onChange={(v) => updateItemInBlock(block.id, index, { ...item, value: v })} style={{ fontSize: 12, color: '#526878' }} />
                </span>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('sl'), value: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add social link</button>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'pills',
      name: 'Pills',
      preview: () => <Pills />,
      render: ({ block, updateItemInBlock, deleteItemFromBlock, addItemToBlock, duplicateItemInBlock, updateBlock }) => {
        const items = Array.isArray(block.content) ? (block.content as any[]) : [];
        const title = (block as any).title || 'Social Links';
        const deleteItem = (index: number) => () => deleteItemFromBlock(block.id, index);
        const duplicateItem = (index: number) => () => duplicateItemInBlock(block.id, index);
        const clearItemField = (itemIndex: number, fieldName: string) => () => {
          const currentItems = Array.isArray(block.content) ? block.content as any[] : [];
          if (itemIndex >= 0 && itemIndex < currentItems.length) {
            updateItemInBlock(block.id, itemIndex, { ...currentItems[itemIndex], [fieldName]: '' });
          }
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {items.map((item: any, index: number) => (
                <span key={item.id} style={{ padding: '3px 9px', borderRadius: 999, border: '1px solid #e2e8f0', fontSize: 12, color: '#475569', position: 'relative', paddingRight: 22 }}>
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={deleteItem(index)} style={{ position: 'absolute', top: '50%', right: 2, transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
                  <EditableField value={item.value} onChange={(v) => updateItemInBlock(block.id, index, { ...item, value: v })} style={{ fontSize: 12, color: '#475569' }} />
                </span>
              ))}
            </div>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => {
              const newItem = { id: generateId('sl'), value: '' };
              addItemToBlock(block.id, newItem);
            }} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, marginTop: 6, padding: 0 }}>+ Add social link</button>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'icons';
    const b = socialLinksBlock({ linkedin: 'linkedin.com/in/username', github: 'github.com/username', website: 'yourwebsite.com' });
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'personal-info',
  label: 'Personal Info',
  icon: '👤',
  category: 'Personal',
  description: 'Name, title, and key details',
  defaultVariant: 'left',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Original working design with full editor support',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="personal-info" variantId="classic" />,
      render: ({ block, updateBlock }) => {
        const info = (block.content as any) || {};
        const title = (block as any).title || 'Personal Information';
        const clearField = (fieldName: string) => () => {
          const data = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
          updateBlock(block.id, { ...(block as any), content: data });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
                {info.photo ? (
                  <img src={info.photo} alt="" style={{ width: 86, height: 86, borderRadius: '50%', objectFit: 'cover', border: '2px solid #8db8d2' }} />
                ) : (
                  <div style={{ width: 86, height: 86, borderRadius: '50%', background: '#8db8d2', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 700 }}>
                    {(info.fullName || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase()}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <EditableField value={info.fullName || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, fullName: v } })} style={{ fontSize: 18, fontWeight: 700, color: '#263746' }} />
                <EditableField value={info.jobTitle || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, jobTitle: v } })} style={{ fontSize: 12, color: '#526878', marginTop: '4px' }} />
              </div>
              <div style={{ display: 'grid', gap: 6, marginTop: 10, fontSize: 12, color: '#526878' }}>
                {(['phone', 'email', 'linkedin', 'github', 'location'] as const).map((key) => info[key] ? (
                  <EditableField key={key} value={String(info[key])} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, [key]: v } })} style={{ fontSize: 12, color: '#526878' }} />
                ) : null)}
              </div>
            </div>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'centered',
      name: 'Centered',
      preview: () => <Centered />,
      render: ({ block, updateBlock }) => {
        const info = (block.content as any) || {};
        const title = (block as any).title || 'Personal Information';
        const clearItemField = (fieldName: string) => () => {
          const data = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
          updateBlock(block.id, { ...(block as any), content: data });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '12px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
              {info.fullName && (
                <EditableField value={String(info.fullName)} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, fullName: v } })} style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }} />
              )}
              {info.jobTitle && (
                <EditableField value={String(info.jobTitle)} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, jobTitle: v } })} style={{ fontSize: 12, color: '#64748b' }} />
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', justifyContent: 'center', marginTop: 4, fontSize: 11, color: '#64748b' }}>
                {(['phone', 'email', 'location', 'linkedin', 'github', 'website'] as const).map((key) => info[key] ? (
                  <EditableField key={key} value={String(info[key])} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, [key]: v } })} style={{ fontSize: 11, color: '#64748b', textAlign: 'center' }} />
                ) : null)}
              </div>
            </div>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'left',
      name: 'Left Aligned',
      preview: () => <WidgetPreview type="personal-info" variantId="left" />,
      render: ({ block, updateBlock }) => {
        const info = (block.content as any) || {};
        const title = (block as any).title || 'Personal Information';
        const clearItemField = (fieldName: string) => () => {
          const data = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
          updateBlock(block.id, { ...(block as any), content: data });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: '#526878', paddingLeft: 10, borderLeft: '2px solid #6366F1' }}>
              {info.fullName && (
                <EditableField value={String(info.fullName)} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, fullName: v } })} style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }} />
              )}
              {info.jobTitle && (
                <EditableField value={String(info.jobTitle)} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, jobTitle: v } })} style={{ fontSize: 12, color: '#64748b' }} />
              )}
              {(['phone', 'email', 'location', 'linkedin', 'github', 'website'] as const).map((key) => info[key] ? (
                <EditableField key={key} value={String(info[key])} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, [key]: v } })} style={{ fontSize: 11, color: '#64748b' }} />
              ) : null)}
            </div>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'minimal',
      name: 'Minimal',
      preview: () => <Minimal />,
      render: ({ block, updateBlock }) => {
        const info = (block.content as any) || {};
        const title = (block as any).title || 'Personal Information';
        const clearItemField = (fieldName: string) => () => {
          const data = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
          updateBlock(block.id, { ...(block as any), content: data });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1, fontSize: 11, color: '#94a3b8' }}>
              {info.fullName && (
                <EditableField value={String(info.fullName)} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, fullName: v } })} style={{ fontSize: 12, fontWeight: 600, color: '#334155' }} />
              )}
              {info.jobTitle && (
                <EditableField value={String(info.jobTitle)} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, jobTitle: v } })} style={{ fontSize: 10, color: '#94a3b8' }} />
              )}
              {(['phone', 'email', 'location'] as const).map((key) => info[key] ? (
                <EditableField key={key} value={String(info[key])} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...info, [key]: v } })} style={{ fontSize: 10, color: '#94a3b8' }} />
              ) : null)}
            </div>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'left';
    const b = personalInfoBlock({ fullName: 'Your Name', jobTitle: 'Job Title', email: 'email@example.com', phone: '+1 (555) 123-4567', location: 'City, State', linkedin: '', github: '', website: '' });
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'profile',
  label: 'Profile',
  icon: '👤',
  category: 'Personal',
  description: 'Name and job title display',
  defaultVariant: 'simple',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Original working design with full editor support',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="profile" variantId="classic" />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        const title = (block as any).title || 'Profile';
        const clearField = (fieldName: string) => () => {
          const content = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
          updateBlock(block.id, { ...(block as any), content });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <EditableField value={data.fullName || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, fullName: v } })} style={{ fontSize: 18, fontWeight: 700, color: '#263746', margin: 0 }} />
            <EditableField value={data.jobTitle || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, jobTitle: v } })} style={{ fontSize: 12, color: '#526878', marginTop: '4px' }} />
          </NodeWrapper>
        );
      },
    },
    {
      id: 'heading',
      name: 'With Heading',
      description: 'Shows a block heading above profile info',
      hasBuiltInHeading: true,
      preview: () => <P label="Profile" />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        const title = (block as any).title || 'Profile';
        const deleteItem = () => () => {};
        const duplicateItem = () => () => {};
        const clearItemField = (fieldName: string) => () => {
          const content = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
          updateBlock(block.id, { ...(block as any), content });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <EditableField value={data.fullName || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, fullName: v } })} style={{ fontSize: 18, fontWeight: 700, color: '#263746', margin: 0 }} />
            <EditableField value={data.jobTitle || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, jobTitle: v } })} style={{ fontSize: 12, color: '#526878', marginTop: '4px' }} />
          </NodeWrapper>
        );
      },
    },
    {
      id: 'simple',
      name: 'Simple',
      preview: () => <ProfileSimple />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <EditableField value={data.fullName || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, fullName: v } })} style={{ fontSize: 18, fontWeight: 700, color: '#263746', margin: 0 }} />
            <EditableField value={data.jobTitle || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, jobTitle: v } })} style={{ fontSize: 12, color: '#526878', marginTop: '2px' }} />
          </div>
        );
      },
    },
    {
      id: 'icon-heading',
      name: 'Icon Heading',
      preview: () => <ProfileIconHeading />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        const title = (block as any).title || 'Profile';
        const clearItemField = (fieldName: string) => () => {
          const content = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
          updateBlock(block.id, { ...(block as any), content });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), title: v })}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#6366F1', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 16, fontWeight: 700, flexShrink: 0 }}>
                {(data.fullName || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase()}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
                <EditableField value={data.fullName || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, fullName: v } })} style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }} />
                <EditableField value={data.jobTitle || ''} onChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, jobTitle: v } })} style={{ fontSize: 12, color: '#526878' }} />
              </div>
            </div>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'simple';
    const b = profileBlock({ fullName: 'Your Name', jobTitle: 'Job Title' });
    return { ...b, style: { ...b.style, variant: v } };
  },
});

register({
  type: 'summary',
  label: 'Summary',
  icon: '📝',
  category: 'Content',
  description: 'Professional summary or about section',
  defaultVariant: 'simple',
  variants: [
    {
      id: 'classic',
      name: 'Classic',
      description: 'Original working design with full editor support',
      hasBuiltInHeading: true,
      preview: () => <WidgetPreview type="summary" variantId="classic" />,
    },
    {
      id: 'heading',
      name: 'With Heading',
      description: 'Shows a block heading above summary text',
      hasBuiltInHeading: true,
      preview: () => <P label="Summary" />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        const title = data.title || 'Summary';
        const text = data.text || '';
        const deleteItem = () => () => {};
        const duplicateItem = () => () => {};
        const clearItemField = (fieldName: string) => () => {
          const content = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
          updateBlock(block.id, { ...(block as any), content });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, title: v } })}>
            <div contentEditable suppressContentEditableWarning style={{ fontSize: 12, color: '#333', lineHeight: 1.6, outline: 'none' }} onBlur={(e) => { const v = e.currentTarget.textContent || ''; if (v !== text) updateBlock(block.id, { ...(block as any), content: { ...data, text: v } }); }}>{text}</div>
          </NodeWrapper>
        );
      },
    },
    {
      id: 'simple',
      name: 'Simple',
      preview: () => <SummarySimple />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        const text = data.text || '';
        return (
          <div contentEditable suppressContentEditableWarning style={{ fontSize: 12, color: '#333', lineHeight: 1.6, outline: 'none' }} onBlur={(e) => { const v = e.currentTarget.textContent || ''; if (v !== text) updateBlock(block.id, { ...(block as any), content: { ...data, text: v } }); }}>{text}</div>
        );
      },
    },
    {
      id: 'accent',
      name: 'Accent Bar',
      preview: () => <SummaryAccent />,
      render: ({ block, updateBlock }) => {
        const data = (block.content as any) || {};
        const title = data.title || 'Summary';
        const text = data.text || '';
        const deleteItem = () => () => {};
        const duplicateItem = () => () => {};
        const clearItemField = (fieldName: string) => () => {
          const content = { ...(block.content as Record<string, unknown>), [fieldName]: '' };
          updateBlock(block.id, { ...(block as any), content });
        };
        return (
          <NodeWrapper title={title} titleEditable onTitleChange={(v) => updateBlock(block.id, { ...(block as any), content: { ...data, title: v } })}>
            <div style={{ borderLeft: '3px solid #C9A961', paddingLeft: 12 }}>
              <div contentEditable suppressContentEditableWarning style={{ fontSize: 12, color: '#333', lineHeight: 1.6, outline: 'none' }} onBlur={(e) => { const v = e.currentTarget.textContent || ''; if (v !== text) updateBlock(block.id, { ...(block as any), content: { ...data, text: v } }); }}>{text}</div>
            </div>
          </NodeWrapper>
        );
      },
    },
  ],
  createDefaultBlock: (variantId?: string) => {
    const v = variantId || 'simple';
    const b = summaryBlock('Professional Summary', 'Add your professional summary here.');
    return { ...b, style: { ...b.style, variant: v } };
  },
});

function EditableField({ value, onChange, style, tag = 'div', onDelete, onDuplicate, onAdd, ...rest }: { value: string; onChange: (v: string) => void; style?: React.CSSProperties; tag?: string; onDelete?: () => void; onDuplicate?: () => void; onAdd?: () => void; [key: string]: any }) {
  const hasControls = Boolean(onDelete || onDuplicate || onAdd);
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      tabIndex={0}
      onBlur={(e) => {
        const newText = (e.currentTarget as HTMLElement).innerText || '';
        if (newText !== value) onChange(newText);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          (e.target as HTMLElement).blur();
        } else if (e.key === 'Tab') {
          e.preventDefault();
          (e.target as HTMLElement).blur();
        }
      }}
      onPaste={(e) => {
        e.preventDefault();
        const text = (e.nativeEvent || e).clipboardData?.getData('text/plain') || '';
        const currentText = (e.target as HTMLElement).innerText || '';
        const selection = window.getSelection();
        if (!selection) return;
        const range = selection.getRangeAt(0);
        const before = currentText.slice(0, range.startOffset);
        const after = currentText.slice(range.endOffset);
        const newText = before + text + after;
        onChange(newText);
        requestAnimationFrame(() => {
          const el = e.target as HTMLElement;
          el.innerText = newText;
          const newRange = document.createRange();
          newRange.selectNodeContents(el);
          newRange.collapse(false);
          selection.removeAllRanges();
          selection.addRange(newRange);
        });
      }}
      style={{ outline: 'none', display: 'inline-block', minWidth: 10, position: hasControls ? 'relative' : undefined, ...style }}
      {...rest}
    >
      {value}
      {hasControls && (
        <span className="editable-field-controls" style={{ position: 'absolute', left: '100%', top: 0, marginLeft: 4, display: 'inline-flex', gap: 2, whiteSpace: 'nowrap', opacity: 0, transition: 'opacity 0.15s' }}>
          {onAdd && (
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onAdd} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Add">+</button>
          )}
          {onDuplicate && (
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onDuplicate} style={{ background: 'transparent', border: 'none', color: '#6366F1', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Duplicate">❐</button>
          )}
          {onDelete && (
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onDelete} style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete">×</button>
          )}
        </span>
      )}
    </span>
  );
}

function NodeWrapper({ title, titleEditable, onTitleChange, children, style, onDelete }: { title?: string; titleEditable?: boolean; onTitleChange?: (v: string) => void; children: React.ReactNode; style?: React.CSSProperties; onDelete?: () => void }) {
  return (
    <div style={{ position: 'relative', ...style }}>
      {onDelete ? (
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onDelete} style={{ position: 'absolute', top: 0, right: 0, background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 12, padding: 0, lineHeight: 1 }} title="Delete block">×</button>
      ) : null}
      {titleEditable !== false && title && onTitleChange ? (
        <div
          style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: '0 0 10px', outline: 'none' }}
        >
          {title}
        </div>
      ) : null}
      {children}
    </div>
  );
}
