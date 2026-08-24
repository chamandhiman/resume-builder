import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useResume } from '../hooks/useResume';
import { templateRegistry, searchTemplates, getFreeTemplates, getPremiumTemplates, TemplateRegistryEntry } from '../data/templates/templateRegistry';
import { templateAccessService } from '../services/templateAccessService';
import { activityService } from '../services/activityService';
import AppPageShell from '../components/layout/AppPageShell';
import TemplateGalleryHeader from '../components/templates/TemplateGalleryHeader';
import TemplateFilterSidebar from '../components/templates/TemplateFilterSidebar';
import TemplateGrid from '../components/templates/TemplateGrid';
import TemplatePreviewModal from '../components/templates/TemplatePreviewModal';
import TemplateEmptyState from '../components/templates/TemplateEmptyState';
import { Filter } from 'lucide-react';
import { createResumeFromTemplate } from '../data/templates/templateStarterData';

type SortOption = 'featured' | 'newest' | 'free' | 'premium' | 'az';
type AccessFilter = 'all' | 'free' | 'premium';

interface Props {
  onNavigate: (page: 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'job-tracker' | 'editor', categoryFilter?: string) => void;
  initialCategoryFilter?: string;
  onUseTemplate?: (template: TemplateRegistryEntry) => void;
}

const Templates: React.FC<Props> = ({ onNavigate, initialCategoryFilter, onUseTemplate }) => {
  const { isAuthenticated, user } = useAuth();
  const { setTemplateId, resume, createNewBlankResume } = useResume();
  const [search, setSearch] = useState('');
  const [accessFilter, setAccessFilter] = useState<AccessFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState(initialCategoryFilter || 'All');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [sort, setSort] = useState<SortOption>('featured');
  const [previewTemplate, setPreviewTemplate] = useState<TemplateRegistryEntry | null>(null);
  const [premiumTarget, setPremiumTarget] = useState<TemplateRegistryEntry | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let result: TemplateRegistryEntry[] = templateRegistry;

    if (search.trim()) {
      result = searchTemplates(search.trim());
    }

    if (accessFilter === 'free') {
      result = result.filter((t) => !t.isPremium);
    } else if (accessFilter === 'premium') {
      result = result.filter((t) => t.isPremium);
    }

    if (categoryFilter !== 'All') {
      result = result.filter((t) => t.category === categoryFilter || t.tags.includes(categoryFilter.toLowerCase()));
    }

    if (industryFilter !== 'All') {
      result = result.filter((t) => t.industries.includes(industryFilter as any));
    }

    result = [...result];
    if (sort === 'free') result = result.filter((t) => !t.isPremium);
    if (sort === 'premium') result = result.filter((t) => t.isPremium);
    if (sort === 'az') result.sort((a, b) => a.name.localeCompare(b.name));

    return result;
  }, [search, accessFilter, categoryFilter, industryFilter, sort]);

  const handleUseTemplate = useCallback((template: TemplateRegistryEntry) => {
    if (template.isPremium && !templateAccessService.isTemplateUnlocked(template.id)) {
      setPremiumTarget(template);
      return;
    }

    if (onUseTemplate) {
      onUseTemplate(template);
      return;
    }

    setTemplateId(template.id);
    activityService.add({ type: 'template_changed', label: 'Template changed', description: template.name });
    onNavigate('editor');
  }, [setTemplateId, onNavigate, onUseTemplate]);

  const handlePreview = useCallback((template: TemplateRegistryEntry) => {
    setPreviewTemplate(template);
  }, []);

  const handleCreateNew = useCallback(() => {
    createNewBlankResume();
    onNavigate('editor');
  }, [createNewBlankResume, onNavigate]);

  const clearFilters = useCallback(() => {
    setSearch('');
    setAccessFilter('all');
    setCategoryFilter('All');
    setIndustryFilter('All');
    setSort('featured');
  }, []);

  const stats = useMemo(() => ({
    total: templateRegistry.length,
    free: getFreeTemplates().length,
    premium: getPremiumTemplates().length,
  }), []);

  const filterSidebar = (
    <TemplateFilterSidebar
      search={search}
      onSearchChange={setSearch}
      accessFilter={accessFilter}
      onAccessFilterChange={setAccessFilter}
      categoryFilter={categoryFilter}
      onCategoryFilterChange={setCategoryFilter}
      industryFilter={industryFilter}
      onIndustryFilterChange={setIndustryFilter}
      sort={sort}
      onSortChange={setSort}
      resultCount={filtered.length}
      onClose={mobileFiltersOpen ? () => setMobileFiltersOpen(false) : undefined}
    />
  );

  return (
    <AppPageShell>
      <div className="template-page">
        {mobileFiltersOpen && (
          <div className="template-mobile-filter-backdrop" onClick={() => setMobileFiltersOpen(false)}>
            <div onClick={(e) => e.stopPropagation()}>
              {filterSidebar}
            </div>
          </div>
        )}

        <div className="template-layout">
          <div className="template-sidebar-desktop">
            {filterSidebar}
          </div>

          <div className="template-main">
            <TemplateGalleryHeader
              title="Resume Templates"
              subtitle="Choose a professional template and make it yours."
              resultCount={filtered.length}
              onCreateNew={handleCreateNew}
            />

            <div className="template-toolbar">
              <button className="btn btn-outline template-mobile-filter-btn" onClick={() => setMobileFiltersOpen(true)}>
                <Filter size={16} />
                Filters
              </button>
              <div className="template-toolbar-spacer" />
            </div>

            {filtered.length === 0 ? (
              <TemplateEmptyState onCreateNew={handleCreateNew} onClearFilters={clearFilters} />
            ) : (
              <TemplateGrid
                templates={filtered}
                onPreview={handlePreview}
                onUse={handleUseTemplate}
                currentTemplateId={resume?.templateId}
              />
            )}
          </div>
        </div>
      </div>

      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onUse={handleUseTemplate}
          isCurrentTemplate={resume?.templateId === previewTemplate.id}
        />
      )}
    </AppPageShell>
  );
};

export default Templates;
