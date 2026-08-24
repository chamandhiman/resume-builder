import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useResume } from '../hooks/useResume';
import { getCategoryData, searchTemplates, getFreeTemplates, getPremiumTemplates, templateRegistry } from '../data/templates/templateRegistry';
import { activityService } from '../services/activityService';
import Header from '../components/layout/Header';
import Drawer from '../components/layout/Drawer';
import AppPageShell from '../components/layout/AppPageShell';
import CategoryGrid from '../components/categories/CategoryGrid';
import CategoryFilters from '../components/categories/CategoryFilters';
import CategoryEmptyState from '../components/categories/CategoryEmptyState';
import TemplatePreviewModal from '../components/templates/TemplatePreviewModal';
import { TemplateRegistryEntry } from '../data/templates/templateRegistry';

type AccessFilter = 'all' | 'free' | 'premium';
type SortOption = 'featured' | 'az' | 'most';

interface Props {
  onNavigate: (page: 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'editor', categoryFilter?: string) => void;
}

const Categories: React.FC<Props> = ({ onNavigate }) => {
  const { isAuthenticated, user } = useAuth();
  const { setTemplateId, resume } = useResume();
  const [search, setSearch] = useState('');
  const [accessFilter, setAccessFilter] = useState<AccessFilter>('all');
  const [sort, setSort] = useState<SortOption>('featured');
  const [previewTemplate, setPreviewTemplate] = useState<TemplateRegistryEntry | null>(null);
  const [premiumTarget, setPremiumTarget] = useState<TemplateRegistryEntry | null>(null);

  const categoryData = useMemo(() => getCategoryData(), []);

  const stats = useMemo(() => ({
    totalCategories: categoryData.length,
    totalTemplates: templateRegistry.length,
    freeTemplates: getFreeTemplates().length,
    premiumTemplates: getPremiumTemplates().length,
  }), [categoryData]);

  const filtered = useMemo(() => {
    let result = categoryData;

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter((c) => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
    }

    if (accessFilter === 'free') {
      result = result.filter((c) => c.previewTemplates.some((t) => !t.isPremium));
    } else if (accessFilter === 'premium') {
      result = result.filter((c) => c.previewTemplates.some((t) => t.isPremium));
    }

    result = [...result];
    if (sort === 'az') result.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'most') result.sort((a, b) => b.templateCount - a.templateCount);

    return result;
  }, [categoryData, search, accessFilter, sort]);

  const handleExplore = useCallback((categoryName: string) => {
    activityService.add({ type: 'category_viewed', label: 'Category viewed', description: categoryName });
    onNavigate('templates', categoryName);
  }, [onNavigate]);

  const handlePreviewTemplate = useCallback((template: TemplateRegistryEntry) => {
    setPreviewTemplate(template);
  }, []);

  const handleUseTemplate = useCallback(async (template: TemplateRegistryEntry) => {
    setTemplateId(template.id);
    activityService.add({ type: 'template_changed', label: 'Template changed', description: template.name });
    onNavigate('editor');
  }, [setTemplateId, onNavigate]);

  const handleCreateNew = useCallback(() => {
    onNavigate('editor');
  }, [onNavigate]);

  const clearFilters = useCallback(() => {
    setSearch('');
    setAccessFilter('all');
    setSort('featured');
  }, []);

  return (
    <AppPageShell>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="dashboard-title">Categories</h1>
          <p className="dashboard-subtitle">Explore resume templates by career category and find a design that fits your industry.</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreateNew}>
          + Create New Resume
        </button>
      </div>

      <div className="category-stats">
        <div className="category-stat-card">
          <span className="category-stat-value">{stats.totalCategories}</span>
          <span className="category-stat-label">Total Categories</span>
        </div>
        <div className="category-stat-card">
          <span className="category-stat-value">{stats.totalTemplates}</span>
          <span className="category-stat-label">Total Templates</span>
        </div>
        <div className="category-stat-card">
          <span className="category-stat-value">{stats.freeTemplates}</span>
          <span className="category-stat-label">Free Templates</span>
        </div>
        <div className="category-stat-card">
          <span className="category-stat-value">{stats.premiumTemplates}</span>
          <span className="category-stat-label">Premium Templates</span>
        </div>
      </div>

      <CategoryFilters
        search={search}
        onSearchChange={setSearch}
        accessFilter={accessFilter}
        onAccessFilterChange={setAccessFilter}
        sort={sort}
        onSortChange={setSort}
      />

      {filtered.length === 0 ? (
        <CategoryEmptyState onCreateNew={handleCreateNew} onClearFilters={clearFilters} />
      ) : (
        <CategoryGrid
          categories={filtered}
          onExplore={handleExplore}
          onPreviewTemplate={handlePreviewTemplate}
        />
      )}

      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onUse={handleUseTemplate}
          isCurrentTemplate={resume?.templateId === previewTemplate.id}
        />
      )}

      {premiumTarget && (
        <div className="auth-modal-overlay" onClick={() => setPremiumTarget(null)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <div className="auth-modal-close" onClick={() => setPremiumTarget(null)} aria-label="Close">
              ✕
            </div>
            <h3 className="auth-title">Premium Template</h3>
            <p className="auth-subtitle">{premiumTarget.name}</p>
            <p className="auth-subtitle">{premiumTarget.description}</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setPremiumTarget(null)}>Cancel</button>
              <button className="btn btn-premium" onClick={() => { setPremiumTarget(null); handleUseTemplate(premiumTarget); }}>
                Buy & Use Template
              </button>
            </div>
          </div>
        </div>
      )}
    </AppPageShell>
  );
};

export default Categories;
