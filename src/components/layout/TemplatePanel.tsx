import React, { useMemo, useState } from 'react';
import { Crown } from 'lucide-react';
import { TemplateRegistryEntry, templateCategories, getTemplatesByCategory, getTemplatesByIndustry, getFreeTemplates, getPremiumTemplates, searchTemplates, templateRegistry } from '../../data/templates';
import { templateAccessService } from '../../services/templateAccessService';

interface Props {
  selected: string;
  onSelect: (id: string) => void;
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

const TemplateThumbnail: React.FC<{ templateId: string; accentColor: string }> = ({ templateId, accentColor }) => {
  const color = getTemplateColor(templateId);

  if (templateId === 'neon-pro') {
    return (
      <div className="thumb" style={{ background: '#0F0F0F', color: '#fff' }}>
        <div className="thumb-header" style={{ background: color, padding: '3px 4px', display: 'flex', gap: '3px', alignItems: 'center' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#E8FF5A', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ width: '60%', height: '3px', background: '#E8FF5A', borderRadius: '2px' }} />
            <div style={{ width: '40%', height: '2px', background: '#888', borderRadius: '1px', marginTop: '2px' }} />
          </div>
        </div>
        <div style={{ display: 'flex', height: '100%' }}>
          <div style={{ width: '35%', padding: '3px', borderRight: '1px solid #222' }}>
            <div style={{ height: '2px', width: '70%', background: accentColor, borderRadius: '1px', marginBottom: '2px' }} />
            {[1,2,3,4].map(i => (
              <div key={i} style={{ height: '2px', width: '90%', background: '#333', borderRadius: '1px', marginBottom: '2px' }} />
            ))}
            <div style={{ height: '2px', width: '50%', background: '#555', borderRadius: '1px', marginBottom: '4px' }} />
            {[1,2,3].map(i => (
              <div key={i} style={{ height: '2px', width: '85%', background: '#2a2a2a', borderRadius: '1px', marginBottom: '1px' }} />
            ))}
          </div>
          <div style={{ flex: 1, padding: '3px' }}>
            <div style={{ height: '2px', width: '50%', background: accentColor, borderRadius: '1px', marginBottom: '3px' }} />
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
      <div className="thumb" style={{ background: '#ffffff', color: '#111' }}>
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
      <div className="thumb" style={{ background: '#ffffff', color: '#111' }}>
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
      <div className="thumb" style={{ background: '#ffffff', color: '#111', display: 'flex' }}>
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
    );
  }

  if (templateId === 'executive-elite') {
    return (
      <div className="thumb" style={{ background: '#ffffff', color: '#111' }}>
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
      <div className="thumb" style={{ background: '#ffffff', color: '#111' }}>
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
      <div className="thumb" style={{ background: '#0F172A', color: '#fff' }}>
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
      <div className="thumb" style={{ background: '#ffffff', color: '#111' }}>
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
    <div className="thumb" style={{ background: '#ffffff', color: '#111' }}>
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

const TemplatePanel: React.FC<Props> = ({ selected, onSelect }) => {
  const [tab, setTab] = useState<'Templates' | 'Categories'>('Templates');
  const [filter, setFilter] = useState<'All' | 'Free' | 'Premium'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [industryFilter, setIndustryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [premiumModal, setPremiumModal] = useState<TemplateRegistryEntry | null>(null);

  const allTemplates = useMemo(() => {
    let result: TemplateRegistryEntry[] = templateRegistry;

    if (searchQuery.trim()) {
      result = searchTemplates(searchQuery.trim());
    } else if (categoryFilter !== 'All') {
      result = getTemplatesByCategory(categoryFilter);
    } else if (industryFilter !== 'All') {
      result = getTemplatesByIndustry(industryFilter);
    }

    if (filter === 'Free') result = result.filter((t) => !t.isPremium);
    if (filter === 'Premium') result = result.filter((t) => t.isPremium);

    return result;
  }, [filter, categoryFilter, industryFilter, searchQuery]);

  const freeTemplates = useMemo(() => allTemplates.filter((t) => !t.isPremium), [allTemplates]);
  const premiumTemplates = useMemo(() => allTemplates.filter((t) => t.isPremium), [allTemplates]);

  const handlePremiumUse = (template: TemplateRegistryEntry) => {
    if (template.isPremium && !templateAccessService.isTemplateUnlocked(template.id)) {
      setPremiumModal(template);
    } else {
      onSelect(template.id);
    }
  };

  return (
    <aside className="template-panel">
      <div className="template-panel-tabs">
        <button className={`template-panel-tab ${tab === 'Templates' ? 'active' : ''}`} onClick={() => setTab('Templates')}>TEMPLATES</button>
        <button className={`template-panel-tab ${tab === 'Categories' ? 'active' : ''}`} onClick={() => setTab('Categories')}>CATEGORIES</button>
      </div>

      <div className="template-panel-body">
        <div className="template-filter-row">
          {['All', 'Free', 'Premium'].map((f) => (
            <button key={f} className={`template-filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f as any)}>{f}</button>
          ))}
        </div>

        {tab === 'Templates' ? (
          <>
            <div className="template-section-title">
              <span>FREE TEMPLATES ({freeTemplates.length})</span>
              <a href="#" className="template-view-all">View All →</a>
            </div>
            <div className="template-grid">
              {freeTemplates.map((t: TemplateRegistryEntry) => (
                <div
                  key={t.id}
                  className={`template-card ${selected === t.id ? 'selected' : ''}`}
                  onClick={() => onSelect(t.id)}
                  role="button"
                  tabIndex={0}
                >
                  <TemplateThumbnail templateId={t.id} accentColor={t.accentColor} />
                  <div className="template-card-badge badge-free">FREE</div>
                  <div className="template-card-name">{t.name}</div>
                </div>
              ))}
            </div>

            <div className="template-section-title">
              <span>PREMIUM TEMPLATES ({premiumTemplates.length})</span>
              <a href="#" className="template-view-all">View All →</a>
            </div>
            <div className="template-grid">
              {premiumTemplates.map((t: TemplateRegistryEntry) => (
                <div
                  key={t.id}
                  className={`template-card ${selected === t.id ? 'selected' : ''}`}
                  onClick={() => handlePremiumUse(t)}
                  role="button"
                  tabIndex={0}
                >
                  <TemplateThumbnail templateId={t.id} accentColor={t.accentColor} />
                  <div className="template-card-badge badge-premium">${t.price ?? 5}</div>
                  <div className="template-card-name">{t.name}</div>
                </div>
              ))}
            </div>

            <div className="premium-cta">
              <h4><Crown size={14} /> Unlock All Premium Templates</h4>
              <p>Get access to 50+ premium templates</p>
              <button className="btn btn-premium-cta">Upgrade to Premium</button>
            </div>
          </>
        ) : (
          <div className="categories-list">
            {templateCategories.filter(c => c !== 'All').map((cat) => (
              <button key={cat} className="category-item">{cat}</button>
            ))}
          </div>
        )}

        {premiumModal && (
          <div className="modal-overlay" onClick={() => setPremiumModal(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <div className="modal-title">Premium Template</div>
                  <div className="modal-subtitle">{premiumModal.name}</div>
                </div>
                <div className="modal-price">${premiumModal.price ?? 5}</div>
              </div>
              <div className="modal-body">
                <p className="modal-description">{premiumModal.description}</p>
              </div>
              <div className="modal-actions">
                <button className="btn btn-outline" onClick={() => setPremiumModal(null)}>Cancel</button>
                <button
                  className="btn btn-premium"
                  onClick={() => {
                    onSelect(premiumModal.id);
                    setPremiumModal(null);
                  }}
                >
                  Buy & Use Template
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default TemplatePanel;
