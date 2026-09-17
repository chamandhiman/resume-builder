import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useResume } from '../hooks/useResume';
import { cloudResumeService } from '../services/cloudResumeService';
import { resumeStorage } from '../services/resumeStorage';
import { exportService } from '../services/exportService';
import { ResumeData } from '../types';
import AppPageShell from '../components/layout/AppPageShell';
import ResumeCard from '../components/resumes/ResumeCard';
import ResumeSearch from '../components/resumes/ResumeSearch';
import ResumeFilters from '../components/resumes/ResumeFilters';
import ResumeEmptyState from '../components/resumes/ResumeEmptyState';
import ImportModal from '../components/import/ImportModal';
import { ResumeImportResult } from '../services/import';
import { generateId } from '../types';
import { templateRegistry } from '../data/templates/templateRegistry';
import { activityService } from '../services/activityService';

type ResumeMeta = {
  id: string;
  title: string;
  templateId: string;
  updatedAt: string;
};

type AccessFilter = 'all' | 'free' | 'premium';
type SortOption = 'updated' | 'created' | 'name-asc' | 'name-desc';

interface Props {
  onNavigate: (page: 'dashboard' | 'resumes' | 'editor') => void;
  cloudResumes?: Array<{ id: string; title: string; templateId: string; updatedAt: string }>;
  onRefreshCloudResumes?: () => void;
}

const toResumeData = (meta: ResumeMeta, base: ResumeData): ResumeData => {
  const safeTitle = (meta.title || 'Untitled Resume').replace(/<[^>]*>/g, '').trim();
  return {
    ...base,
    id: meta.id,
    personalInfo: { ...base.personalInfo, fullName: safeTitle, jobTitle: safeTitle },
    updatedAt: meta.updatedAt,
  };
};

const MyResumes: React.FC<Props> = ({ onNavigate, cloudResumes = [], onRefreshCloudResumes }) => {
  const { isAuthenticated, user } = useAuth();
  const { createNewBlankResume, replaceResume } = useResume();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [accessFilter, setAccessFilter] = useState<AccessFilter>('all');
  const [templateFilter, setTemplateFilter] = useState('');
  const [sort, setSort] = useState<SortOption>('updated');
  const [importOpen, setImportOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const pageSize = 20;
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const localResume = resumeStorage.load();
  const localList = resumeStorage.getList();

  const refresh = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await onRefreshCloudResumes?.();
    } catch {
      setError('Unable to load your resumes.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, onRefreshCloudResumes]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const allResumes: ResumeMeta[] = useMemo(() => {
    const local = localList.map((r) => ({ id: r.id, title: r.name || r.title || 'Untitled', templateId: r.templateId || 'neon-pro', updatedAt: new Date(r.updatedAt).toISOString() }));
    const combined = [...cloudResumes, ...local];
    const seen = new Set<string>();
    return combined.filter((r) => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [cloudResumes, localList, localResume.templateId, revision]);

  const filtered = useMemo(() => {
    let result = allResumes;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((r) => {
        const template = templateRegistry.find((t) => t.id === r.templateId);
        return r.title.toLowerCase().includes(q) || (template?.name || '').toLowerCase().includes(q);
      });
    }

    if (accessFilter !== 'all') {
      result = result.filter((r) => {
        const template = templateRegistry.find((t) => t.id === r.templateId);
        if (accessFilter === 'free') return !template?.isPremium;
        if (accessFilter === 'premium') return template?.isPremium || false;
        return true;
      });
    }

    if (templateFilter) {
      result = result.filter((r) => r.templateId === templateFilter);
    }

    result = [...result].sort((a, b) => {
      if (sort === 'name-asc') return a.title.localeCompare(b.title);
      if (sort === 'name-desc') return b.title.localeCompare(a.title);
      if (sort === 'created') return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    return result;
  }, [allResumes, search, accessFilter, templateFilter, sort]);

  useEffect(() => {
    setVisibleCount(pageSize);
  }, [search, accessFilter, templateFilter, sort]);

  const visibleResumes = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMore = visibleCount < filtered.length;

  const handleEdit = useCallback(async (meta: ResumeMeta) => {
    let resumeData = toResumeData(meta, localResume);
    if (isAuthenticated && user) {
      const cloudData = await cloudResumeService.getCloudResume(user.uid, meta.id);
      if (cloudData) {
        resumeData = cloudData;
      }
    } else {
      const localData = resumeStorage.loadById(meta.id);
      if (localData) {
        resumeData = localData;
      }
    }
    replaceResume(resumeData);
    onNavigate('editor');
  }, [isAuthenticated, user, localResume, onNavigate, replaceResume]);

  const handleDuplicate = useCallback(async (meta: ResumeMeta) => {
    let resumeData = toResumeData(meta, localResume);
    if (isAuthenticated && user) {
      const cloudData = await cloudResumeService.getCloudResume(user.uid, meta.id);
      if (cloudData) {
        resumeData = cloudData;
      }
    } else {
      const localData = resumeStorage.loadById(meta.id);
      if (localData) {
        resumeData = localData;
      }
    }
    const newId = generateId('resume');
    const duplicated = { ...JSON.parse(JSON.stringify(resumeData)), id: newId, personalInfo: { ...resumeData.personalInfo, fullName: `${meta.title} (Copy)`, jobTitle: `${meta.title} (Copy)` }, updatedAt: new Date().toISOString() };
    if (isAuthenticated && user) {
      await cloudResumeService.createCloudResume(user.uid, duplicated);
      refresh();
    } else {
      resumeStorage.save(duplicated);
      setRevision((r) => r + 1);
    }
    activityService.add({ type: 'resume_duplicated', label: 'Resume duplicated', description: meta.title });
  }, [isAuthenticated, user, localResume, refresh]);

  const handleRename = useCallback(async (id: string, title: string) => {
    if (isAuthenticated && user) {
      const cloudData = await cloudResumeService.getCloudResume(user.uid, id);
      if (cloudData) {
        cloudData.personalInfo = { ...cloudData.personalInfo, fullName: title, jobTitle: title };
        cloudData.updatedAt = new Date().toISOString();
        await cloudResumeService.saveCloudResume(user.uid, cloudData);
        refresh();
      }
    } else {
      const list = resumeStorage.getList();
      const idx = list.findIndex((r) => r.id === id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], name: title, title, updatedAt: Date.now() };
        localStorage.setItem('loveable_resumes_list', JSON.stringify(list));
        const localData = resumeStorage.loadById(id);
        if (localData) {
          localData.personalInfo = { ...localData.personalInfo, fullName: title, jobTitle: title };
          localData.updatedAt = new Date().toISOString();
          resumeStorage.save(localData);
        }
        setRevision((r) => r + 1);
      }
    }
    activityService.add({ type: 'resume_updated', label: 'Resume renamed', description: title });
  }, [isAuthenticated, user, refresh]);

  const handleDelete = useCallback(async (id: string) => {
    const meta = allResumes.find((r) => r.id === id);
    if (!meta) return;
    if (isAuthenticated && user) {
      await cloudResumeService.deleteCloudResume(user.uid, id);
      refresh();
    } else {
      resumeStorage.delete(id);
      setRevision((r) => r + 1);
    }
    activityService.add({ type: 'resume_deleted', label: 'Resume deleted', description: meta.title });
  }, [allResumes, isAuthenticated, user, refresh]);

  const handleDownload = useCallback(async (meta: ResumeMeta) => {
    let resumeData = toResumeData(meta, localResume);
    if (isAuthenticated && user) {
      const cloudData = await cloudResumeService.getCloudResume(user.uid, meta.id);
      if (cloudData) {
        resumeData = cloudData;
      }
    } else {
      const localData = resumeStorage.loadById(meta.id);
      if (localData) {
        resumeData = localData;
      }
    }
    try {
      await exportService.export('docx', resumeData, null, resumeData.personalInfo.fullName || 'resume');
    } catch {
      // ignore
    }
    activityService.add({ type: 'resume_downloaded', label: 'Resume downloaded', description: meta.title });
  }, [isAuthenticated, user, localResume]);

  const handleCreateNew = useCallback(() => {
    createNewBlankResume();
    onNavigate('editor');
  }, [onNavigate, createNewBlankResume]);

  const handleImport = useCallback(() => {
    setImportOpen(true);
  }, []);

  return (
    <AppPageShell>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="dashboard-title">My Resumes</h1>
          <p className="dashboard-subtitle">Create, edit and manage all your resumes in one place.</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreateNew}>
          + Create New Resume
        </button>
      </div>

      <div className="resume-toolbar">
        <ResumeSearch value={search} onChange={setSearch} />
        <ResumeFilters
          accessFilter={accessFilter}
          templateFilter={templateFilter}
          onAccessFilterChange={setAccessFilter}
          onTemplateFilterChange={setTemplateFilter}
          sort={sort}
          onSortChange={setSort}
        />
      </div>

      {error && (
        <div className="dashboard-empty">
          <p className="dashboard-empty-title">{error}</p>
           <button className="btn btn-primary" onClick={refresh}>Try Again</button>
        </div>
      )}

      {!error && loading && (
        <div className="resume-loading-state">
          <div className="resume-loading-spinner" />
          <p className="resume-loading-text">Please wait, loading your resumes...</p>
        </div>
      )}

      {!error && !loading && filtered.length === 0 && (
        <ResumeEmptyState onCreateNew={handleCreateNew} onImport={handleImport} />
      )}

      {!error && !loading && filtered.length > 0 && (
        <>
          <div className="resume-grid">
            {visibleResumes.map((resume) => (
              <ResumeCard
                key={resume.id}
                resume={toResumeData(resume, localResume)}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
                onDownload={handleDownload}
                onRename={handleRename}
              />
            ))}
          </div>
          {hasMore && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
              <button className="btn btn-outline" onClick={() => setVisibleCount((c) => c + pageSize)} style={{ minHeight: 44, padding: '0 24px' }}>
                Load More ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}

      <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={async (result) => {
        if (isAuthenticated && user) {
          await cloudResumeService.createCloudResume(user.uid, result.resume);
          refresh();
        } else {
          resumeStorage.save(result.resume);
          setRevision((r) => r + 1);
        }
        activityService.add({ type: 'resume_imported', label: 'Resume imported', description: 'Imported resume file' });
        setImportOpen(false);
      }} />
    </AppPageShell>
  );
};

export default MyResumes;

