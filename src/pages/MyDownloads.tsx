import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useResume } from '../hooks/useResume';
import { cloudResumeService } from '../services/cloudResumeService';
import { resumeStorage } from '../services/resumeStorage';
import { downloadHistoryService } from '../services/downloadHistoryService';
import { DownloadRecord } from '../services/downloadHistoryService';
import { activityService } from '../services/activityService';
import { ResumeData } from '../types';
import Header from '../components/layout/Header';
import Drawer from '../components/layout/Drawer';
import AppPageShell from '../components/layout/AppPageShell';
import DownloadStats from '../components/downloads/DownloadStats';
import DownloadList from '../components/downloads/DownloadList';
import DownloadFilters from '../components/downloads/DownloadFilters';
import DownloadEmptyState from '../components/downloads/DownloadEmptyState';
import DeleteDownloadDialog from '../components/downloads/DeleteDownloadDialog';
import ClearDownloadsDialog from '../components/downloads/ClearDownloadsDialog';
import ImportModal from '../components/import/ImportModal';
import { ResumeImportResult } from '../services/import';

type FormatFilter = 'all' | 'pdf' | 'docx';
type DateFilter = 'all' | 'today' | 'week' | 'month';
type SortOption = 'newest' | 'oldest' | 'name-asc' | 'name-desc';

interface Props {
  onNavigate: (page: 'dashboard' | 'resumes' | 'downloads' | 'editor') => void;
}

const MyDownloads: React.FC<Props> = ({ onNavigate }) => {
  const { isAuthenticated, user } = useAuth();
  const { replaceResume } = useResume();
  const [records, setRecords] = useState<DownloadRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [templateFilter, setTemplateFilter] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [sort, setSort] = useState<SortOption>('newest');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteTitle, setDeleteTitle] = useState('');
  const [clearOpen, setClearOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [revision, setRevision] = useState(0);

  const localResume = resumeStorage.load();

  const loadRecords = useCallback(() => {
    setError(null);
    try {
      const list = downloadHistoryService.list();
      setRecords(list);
    } catch {
      setError('Unable to load download history.');
      setRecords([]);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadRecords();
    setLoading(false);
  }, [loadRecords, revision]);

  const filtered = useMemo(() => {
    let result = records;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((r) => r.resumeTitle.toLowerCase().includes(q) || r.templateId.toLowerCase().includes(q) || r.format.toLowerCase().includes(q));
    }

    if (formatFilter !== 'all') {
      result = result.filter((r) => r.format === formatFilter);
    }

    if (templateFilter) {
      result = result.filter((r) => r.templateId === templateFilter);
    }

    if (dateFilter !== 'all') {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay()).getTime();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      result = result.filter((r) => {
        if (dateFilter === 'today') return r.timestamp >= startOfDay;
        if (dateFilter === 'week') return r.timestamp >= startOfWeek;
        if (dateFilter === 'month') return r.timestamp >= startOfMonth;
        return true;
      });
    }

    result = [...result].sort((a, b) => {
      if (sort === 'oldest') return a.timestamp - b.timestamp;
      if (sort === 'name-asc') return a.resumeTitle.localeCompare(b.resumeTitle);
      if (sort === 'name-desc') return b.resumeTitle.localeCompare(a.resumeTitle);
      return b.timestamp - a.timestamp;
    });

    return result;
  }, [records, search, formatFilter, templateFilter, dateFilter, sort]);

  const stats = useMemo(() => {
    const total = records.length;
    const pdf = records.filter((r) => r.format === 'pdf').length;
    const docx = records.filter((r) => r.format === 'docx').length;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const thisMonth = records.filter((r) => r.timestamp >= startOfMonth).length;
    return { total, pdf, docx, thisMonth };
  }, [records]);

  const handleDelete = useCallback((id: string) => {
    const found = records.find((r) => r.id === id);
    setDeleteTitle(found?.resumeTitle || '');
    setDeleteTarget(id);
  }, [records]);

  const confirmDelete = useCallback(() => {
    if (!deleteTarget) return;
    downloadHistoryService.remove(deleteTarget);
    activityService.add({ type: 'download_history_deleted', label: 'Download removed', description: deleteTitle });
    setDeleteTarget(null);
    setDeleteTitle('');
    setRevision((r) => r + 1);
  }, [deleteTarget, deleteTitle]);

  const confirmClear = useCallback(() => {
    downloadHistoryService.clear();
    activityService.add({ type: 'download_history_cleared', label: 'Download history cleared', description: 'All download history cleared' });
    setClearOpen(false);
    setRevision((r) => r + 1);
  }, []);

  const handleOpenResume = useCallback(async (record: DownloadRecord) => {
    let resumeData: ResumeData = { ...localResume, id: record.resumeId, personalInfo: { ...localResume.personalInfo, fullName: record.resumeTitle, jobTitle: record.resumeTitle }, updatedAt: new Date().toISOString() };
    if (isAuthenticated && user) {
      const cloudData = await cloudResumeService.getCloudResume(user.uid, record.resumeId);
      if (cloudData) {
        resumeData = cloudData;
      }
    } else {
      const localData = resumeStorage.loadById(record.resumeId);
      if (localData) {
        resumeData = localData;
      }
    }
    replaceResume(resumeData);
    onNavigate('editor');
  }, [localResume, isAuthenticated, user, replaceResume, onNavigate]);

  const handleCreateNew = useCallback(() => {
    onNavigate('editor');
  }, [onNavigate]);

  const handleImport = useCallback(() => {
    setImportOpen(true);
  }, []);

  return (
    <AppPageShell>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="dashboard-title">My Downloads</h1>
          <p className="dashboard-subtitle">Access your exported resumes and download them again.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {records.length > 0 && (
            <button className="btn btn-outline" onClick={() => setClearOpen(true)}>Clear Download History</button>
          )}
          <button className="btn btn-primary" onClick={handleCreateNew}>+ Create New Resume</button>
        </div>
      </div>

      <DownloadStats {...stats} />

      <div className="resume-toolbar">
        <div className="resume-search">
          <input
            type="text"
            placeholder="Search downloads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search downloads"
          />
        </div>
        <DownloadFilters
          formatFilter={formatFilter}
          templateFilter={templateFilter}
          dateFilter={dateFilter}
          onFormatFilterChange={setFormatFilter}
          onTemplateFilterChange={setTemplateFilter}
          onDateFilterChange={setDateFilter}
          sort={sort}
          onSortChange={setSort}
        />
      </div>

      {error && (
        <div className="dashboard-empty">
          <p className="dashboard-empty-title">{error}</p>
          <button className="btn btn-primary" onClick={loadRecords}>Try Again</button>
        </div>
      )}

      {!error && loading && (
        <div className="download-list">
          {[1, 2, 3].map((i) => (
            <div key={i} className="download-row download-row-skeleton">
              <div className="skeleton skeleton-thumb" />
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-meta" />
              <div className="skeleton skeleton-format" />
              <div className="skeleton skeleton-date" />
              <div className="skeleton skeleton-actions" />
            </div>
          ))}
        </div>
      )}

      {!error && !loading && filtered.length === 0 && (
        <DownloadEmptyState onCreateNew={handleCreateNew} onNavigateMyResumes={() => onNavigate('resumes')} />
      )}

      {!error && !loading && filtered.length > 0 && (
        <DownloadList records={filtered} onOpenResume={handleOpenResume} onDelete={handleDelete} onRefresh={() => setRevision((r) => r + 1)} />
      )}

      <DeleteDownloadDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={confirmDelete} title={deleteTitle} />
      <ClearDownloadsDialog open={clearOpen} onClose={() => setClearOpen(false)} onConfirm={confirmClear} />
      <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={(result) => {
        if (isAuthenticated && user) {
          cloudResumeService.createCloudResume(user.uid, result.resume).then(() => {
            loadRecords();
            setImportOpen(false);
          });
        } else {
          resumeStorage.save(result.resume);
          setImportOpen(false);
          setRevision((r) => r + 1);
        }
        activityService.add({ type: 'resume_imported', label: 'Resume imported', description: 'Imported resume file' });
      }} />
    </AppPageShell>
  );
};

export default MyDownloads;
