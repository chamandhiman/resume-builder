import React, { useMemo, useState, memo, useCallback } from 'react';
import { TemplateRegistryEntry, templateCategories, getTemplatesByCategory, getTemplatesByIndustry, searchTemplates, templateRegistry } from '../../data/templates';
import { templateAccessService } from '../../services/templateAccessService';
import { ResumePreviewProvider } from '../../context/ResumePreviewProvider';
import { Check } from 'lucide-react';

interface Props {
  selected: string;
  onSelect: (id: string) => void;
  onChoose?: () => void;
  appliedTemplateId?: string;
}

const TemplatePanel: React.FC<Props> = ({ selected, onSelect, onChoose, appliedTemplateId }) => {
  const [tab, setTab] = useState<'Templates' | 'Categories'>('Templates');
  const [filter, setFilter] = useState<'All' | 'Free' | 'Premium'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [industryFilter, setIndustryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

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

  const handleSelect = useCallback((template: TemplateRegistryEntry) => {
    onSelect(template.id);
  }, [onSelect]);

  const handleChoose = useCallback(() => {
    if (!onChoose || !selected) return;
    onChoose();
  }, [onChoose, selected]);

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
            {allTemplates.length === 0 && (
              <div className="template-empty-state" style={{ padding: 24, color: '#475569', textAlign: 'center' }}>
                <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8, color: '#1e293b' }}>No templates available</div>
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>The template library is currently empty. The app remains fully editable without a selected resume template.</div>
              </div>
            )}

            {freeTemplates.length > 0 && (
              <>
                <div className="template-section-title">Free Templates</div>
                <div className="template-gallery">
                  {freeTemplates.map((t: TemplateRegistryEntry) => (
                    <TemplatePanelCard
                      key={t.id}
                      template={t}
                      selected={selected === t.id}
                      applied={appliedTemplateId === t.id}
                      onSelect={handleSelect}
                    />
                  ))}
                </div>
              </>
            )}

            {premiumTemplates.length > 0 && (
              <>
                <div className="template-section-title">Premium Templates</div>
                <div className="template-gallery">
                  {premiumTemplates.map((t: TemplateRegistryEntry) => (
                    <TemplatePanelCard
                      key={t.id}
                      template={t}
                      selected={selected === t.id}
                      applied={appliedTemplateId === t.id}
                      onSelect={handleSelect}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="categories-list">
            {templateCategories.filter(c => c !== 'All').map((cat) => (
              <button key={cat} className="category-item" onClick={() => { setCategoryFilter(cat); setTab('Templates'); }}>{cat}</button>
            ))}
          </div>
        )}
      </div>

      {onChoose && (
        <div className="template-panel-footer">
          <button className="btn template-choose-btn" onClick={handleChoose} disabled={!selected}>
            Choose Template
          </button>
        </div>
      )}
    </aside>
  );
};

interface TemplatePanelCardProps {
  template: TemplateRegistryEntry;
  selected: boolean;
  applied: boolean;
  onSelect: (template: TemplateRegistryEntry) => void;
}

const TemplatePanelCard: React.FC<TemplatePanelCardProps> = memo(({ template, selected, applied, onSelect }) => {
  const previewData = template.createTemplate();
  const TemplateComponent = template.component;
  const isPremium = template.isPremium;
  const isUnlocked = templateAccessService.isTemplateUnlocked(template.id);

  return (
    <div
      className={`template-panel-card ${selected ? 'template-panel-card--selected' : ''} ${applied ? 'template-panel-card--applied' : ''}`}
      onClick={() => onSelect(template)}
      role="button"
      tabIndex={0}
    >
      <div className="template-panel-card-preview">
        <div className="template-panel-card-preview-inner">
          {template.preview ? (
            <img src={template.preview} alt={template.name} className="template-card-preview-image" />
          ) : (
            <ResumePreviewProvider data={previewData}>
              <TemplateComponent resume={previewData} />
            </ResumePreviewProvider>
          )}
        </div>
        {selected && (
          <div className="template-panel-card-check">
            <Check size={18} />
          </div>
        )}
        {isPremium && !isUnlocked && (
          <div className="template-panel-card-premium-lock">
            <span className="template-panel-card-lock-text">Premium</span>
          </div>
        )}
      </div>
      <div className="template-panel-card-body">
        <div className="template-panel-card-name">{template.name}</div>
        <div className="template-panel-card-meta">
          <span className="template-panel-card-category">{template.category}</span>
          {isPremium && (
            <span className="template-panel-card-badge">
              Premium
            </span>
          )}
        </div>
      </div>
    </div>
  );
});

export default TemplatePanel;
