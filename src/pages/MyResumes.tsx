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

const MyResumes: React.FC<Props> = ({ onNavigate }) => {
  const { isAuthenticated, user } = useAuth();
  const { createNewBlankResume, replaceResume } = useResume();
  const [cloudResumes, setCloudResumes] = useState<ResumeMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [accessFilter, setAccessFilter] = useState<AccessFilter>('all');
  const [templateFilter, setTemplateFilter] = useState('');
  const [sort, setSort] = useState<SortOption>('updated');
  const [importOpen, setImportOpen] = useState(false);
  const [revision, setRevision] = useState(0);

  const localResume = resumeStorage.load();
  const localList = resumeStorage.getList();

  const loadCloudResumes = useCallback(async () => {
    if (!isAuthenticated || !user) return;
    setLoading(true);
    setError(null);
    try {
      const metas = await cloudResumeService.getCloudResumes(user.uid);
      setCloudResumes(metas.map((m) => ({ id: m.id, title: m.title, templateId: m.templateId, updatedAt: m.updatedAt })));
    } catch {
      setError('Unable to load your resumes.');
      setCloudResumes([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadCloudResumes();
  }, [loadCloudResumes]);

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
      loadCloudResumes();
    } else {
      resumeStorage.save(duplicated);
      setRevision((r) => r + 1);
    }
    activityService.add({ type: 'resume_duplicated', label: 'Resume duplicated', description: meta.title });
  }, [isAuthenticated, user, localResume, loadCloudResumes]);

  const handleRename = useCallback(async (id: string, title: string) => {
    if (isAuthenticated && user) {
      const cloudData = await cloudResumeService.getCloudResume(user.uid, id);
      if (cloudData) {
        cloudData.personalInfo = { ...cloudData.personalInfo, fullName: title, jobTitle: title };
        cloudData.updatedAt = new Date().toISOString();
        await cloudResumeService.saveCloudResume(user.uid, cloudData);
        loadCloudResumes();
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
  }, [isAuthenticated, user, loadCloudResumes]);

  const handleDelete = useCallback(async (id: string) => {
    const meta = allResumes.find((r) => r.id === id);
    if (!meta) return;
    if (isAuthenticated && user) {
      await cloudResumeService.deleteCloudResume(user.uid, id);
      loadCloudResumes();
    } else {
      resumeStorage.delete(id);
      setRevision((r) => r + 1);
    }
    activityService.add({ type: 'resume_deleted', label: 'Resume deleted', description: meta.title });
  }, [allResumes, isAuthenticated, user, loadCloudResumes]);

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
          <button className="btn btn-primary" onClick={loadCloudResumes}>Try Again</button>
        </div>
      )}

      {!error && loading && (
        <div className="resume-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="resume-card resume-card-skeleton">
              <div className="resume-card-preview skeleton" />
              <div className="resume-card-body">
                <div className="skeleton skeleton-title" />
                <div className="skeleton skeleton-meta" />
                <div className="skeleton skeleton-footer" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!error && !loading && filtered.length === 0 && (
        <ResumeEmptyState onCreateNew={handleCreateNew} onImport={handleImport} />
      )}

      {!error && !loading && filtered.length > 0 && (
        <div className="resume-grid">
          {filtered.map((resume) => (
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
      )}

      <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={async (result) => {
        if (isAuthenticated && user) {
          await cloudResumeService.createCloudResume(user.uid, result.resume);
          loadCloudResumes();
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

