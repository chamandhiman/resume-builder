import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useResume } from '../hooks/useResume';
import { CoverLetter } from '../types';
import { coverLetterStorage } from '../services/coverLetterStorage';
import { cloudCoverLetterService } from '../services/cloudCoverLetterService';
import { downloadHistoryService } from '../services/downloadHistoryService';
import { activityService } from '../services/activityService';
import { exportCoverLetterPDF } from '../services/export/coverLetterPdfExportService';
import { exportCoverLetterDOCX } from '../services/export/coverLetterDocxExportService';
import { generateId } from '../types';
import Header from '../components/layout/Header';
import Drawer from '../components/layout/Drawer';
import AppPageShell from '../components/layout/AppPageShell';
import CoverLetterCard from '../components/coverletters/CoverLetterCard';
import CoverLetterGrid from '../components/coverletters/CoverLetterGrid';
import CoverLetterSearch from '../components/coverletters/CoverLetterSearch';
import CoverLetterFilters from '../components/coverletters/CoverLetterFilters';
import CoverLetterEmptyState from '../components/coverletters/CoverLetterEmptyState';
import CoverLetterEditor from '../components/coverletters/CoverLetterEditor';
import CoverLetterPreview from '../components/coverletters/CoverLetterPreview';
import DeleteCoverLetterDialog from '../components/coverletters/DeleteCoverLetterDialog';

type SortOption = 'updated' | 'created' | 'name-asc' | 'name-desc';

interface Props {
  onNavigate: (page: 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'editor') => void;
}

const STORAGE_KEY = 'loveable_cover_letters';
const LIST_KEY = 'loveable_cover_letters_list';

const CoverLetters: React.FC<Props> = ({ onNavigate }) => {
  const { isAuthenticated, user } = useAuth();
  const { resume } = useResume();
  const [coverLetters, setCoverLetters] = useState<CoverLetter[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('updated');
  const [editingCoverLetter, setEditingCoverLetter] = useState<CoverLetter | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CoverLetter | null>(null);
  const [revision, setRevision] = useState(0);

  const loadCoverLetters = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (isAuthenticated && user) {
        const cloudLetters = await cloudCoverLetterService.getCloudCoverLetters(user.uid);
        setCoverLetters(cloudLetters.map((c) => ({ ...c, updatedAt: c.updatedAt || c.createdAt })));
      } else {
        setCoverLetters(coverLetterStorage.getAll());
      }
    } catch {
      setError('Unable to load cover letters.');
      setCoverLetters([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadCoverLetters();
  }, [loadCoverLetters, revision]);

  const filtered = useMemo(() => {
    let result = coverLetters;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.companyName.toLowerCase().includes(q) ||
          c.jobTitle.toLowerCase().includes(q) ||
          c.recipientName.toLowerCase().includes(q)
      );
    }
    result = [...result].sort((a, b) => {
      if (sort === 'created') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sort === 'name-asc') return a.title.localeCompare(b.title);
      if (sort === 'name-desc') return b.title.localeCompare(a.title);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    return result;
  }, [coverLetters, search, sort]);

  const stats = useMemo(() => {
    const total = coverLetters.length;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const thisMonth = coverLetters.filter((c) => new Date(c.createdAt).getTime() >= startOfMonth).length;
    const recentlyUpdated = coverLetters.filter((c) => {
      const diffMs = now.getTime() - new Date(c.updatedAt).getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      return diffHours < 24;
    }).length;
    return { total, thisMonth, recentlyUpdated };
  }, [coverLetters]);

  const handleCreate = useCallback(() => {
    const now = new Date().toISOString();
    const newCoverLetter: CoverLetter = {
      id: generateId('cover-letter'),
      title: 'Untitled Cover Letter',
      recipientName: '',
      companyName: '',
      jobTitle: '',
      jobDescription: '',
      opening: '',
      body: '',
      closing: 'Sincerely,',
      senderName: resume?.personalInfo?.fullName || '',
      senderEmail: resume?.personalInfo?.email || '',
      senderPhone: resume?.personalInfo?.phone || '',
      createdAt: now,
      updatedAt: now,
    };
    setEditingCoverLetter(newCoverLetter);
  }, [resume]);

  const handleEdit = useCallback((coverLetter: CoverLetter) => {
    setEditingCoverLetter(coverLetter);
  }, []);

  const handleSave = useCallback(async (coverLetter: CoverLetter) => {
    try {
      if (isAuthenticated && user) {
        await cloudCoverLetterService.saveCloudCoverLetter(user.uid, coverLetter);
      } else {
        coverLetterStorage.save(coverLetter);
      }
      setRevision((r) => r + 1);
      activityService.add({ type: 'cover_letter_updated', label: 'Cover letter updated', description: coverLetter.title });
    } catch {
      // ignore
    }
  }, [isAuthenticated, user]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      if (isAuthenticated && user) {
        await cloudCoverLetterService.deleteCloudCoverLetter(user.uid, id);
      } else {
        coverLetterStorage.delete(id);
      }
      activityService.add({ type: 'cover_letter_deleted', label: 'Cover letter deleted', description: deleteTarget?.title || '' });
      setDeleteTarget(null);
      setRevision((r) => r + 1);
    } catch {
      // ignore
    }
  }, [isAuthenticated, user, deleteTarget]);

  const handleDuplicate = useCallback(async (coverLetter: CoverLetter) => {
    const now = new Date().toISOString();
    const duplicate: CoverLetter = {
      ...coverLetter,
      id: generateId('cover-letter'),
      title: `${coverLetter.title} Copy`,
      createdAt: now,
      updatedAt: now,
    };
    try {
      if (isAuthenticated && user) {
        await cloudCoverLetterService.createCloudCoverLetter(user.uid, duplicate);
      } else {
        coverLetterStorage.save(duplicate);
      }
      activityService.add({ type: 'cover_letter_duplicated', label: 'Cover letter duplicated', description: coverLetter.title });
      setRevision((r) => r + 1);
    } catch {
      // ignore
    }
  }, [isAuthenticated, user]);

  const handleDownload = useCallback(async (coverLetter: CoverLetter) => {
    try {
      const element = document.createElement('div');
      element.style.position = 'fixed';
      element.style.left = '-9999px';
      element.style.top = '0';
      element.style.width = '794px';
      element.innerHTML = '';
      document.body.appendChild(element);

      const preview = document.createElement('div');
      preview.innerHTML = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; color: #1a1a1a; padding: 40px; background: #fff;">
          <div style="font-size: 18px; font-weight: 700; margin-bottom: 8px;">${coverLetter.senderName}</div>
          <div style="font-size: 14px; color: #555; margin-bottom: 4px;">${coverLetter.senderEmail} • ${coverLetter.senderPhone}</div>
          <div style="font-size: 14px; color: #555; margin-bottom: 24px;">${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
          <div style="font-size: 14px; margin-bottom: 4px;">${coverLetter.recipientName}</div>
          <div style="font-size: 14px; margin-bottom: 4px;">${coverLetter.companyName}</div>
          <div style="font-size: 14px; margin-bottom: 24px;">${coverLetter.jobTitle}</div>
          <div style="font-size: 14px; margin-bottom: 24px;">Subject: Application for ${coverLetter.jobTitle || 'Position'}</div>
          <div style="font-size: 14px; margin-bottom: 24px;">Dear ${coverLetter.recipientName || 'Hiring Manager'},</div>
          <div style="font-size: 14px; white-space: pre-wrap; margin-bottom: 24px;">${coverLetter.opening}</div>
          <div style="font-size: 14px; white-space: pre-wrap; margin-bottom: 24px;">${coverLetter.body}</div>
          <div style="font-size: 14px; white-space: pre-wrap; margin-bottom: 24px;">${coverLetter.closing}</div>
          <div style="font-size: 14px;">Sincerely,</div>
          <div style="font-size: 14px; font-weight: 600;">${coverLetter.senderName}</div>
        </div>
      `;
      element.appendChild(preview);

      await exportCoverLetterPDF(coverLetter, element, coverLetter.title);
      document.body.removeChild(element);

      downloadHistoryService.add({ resumeId: coverLetter.id, resumeTitle: coverLetter.title, templateId: 'cover-letter', format: 'pdf', documentType: 'cover-letter' });
      activityService.add({ type: 'cover_letter_downloaded', label: 'Cover letter downloaded', description: coverLetter.title });
    } catch {
      // ignore
    }
  }, []);

  const handleDownloadDOCX = useCallback(async (coverLetter: CoverLetter) => {
    try {
      await exportCoverLetterDOCX(coverLetter, coverLetter.title);
      downloadHistoryService.add({ resumeId: coverLetter.id, resumeTitle: coverLetter.title, templateId: 'cover-letter', format: 'docx', documentType: 'cover-letter' });
      activityService.add({ type: 'cover_letter_downloaded', label: 'Cover letter downloaded', description: coverLetter.title });
    } catch {
      // ignore
    }
  }, []);

  if (editingCoverLetter) {
    return (
      <CoverLetterEditor
        coverLetter={editingCoverLetter}
        onChange={setEditingCoverLetter}
        onBack={() => { setEditingCoverLetter(null); loadCoverLetters(); }}
        onDelete={() => setDeleteTarget(editingCoverLetter)}
        onDownloadPDF={() => handleDownload(editingCoverLetter)}
        onDownloadDOCX={() => handleDownloadDOCX(editingCoverLetter)}
      />
    );
  }

  return (
    <AppPageShell>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="dashboard-title">Cover Letters</h1>
          <p className="dashboard-subtitle">Create professional cover letters tailored to your job applications.</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Create Cover Letter
        </button>
      </div>

      <div className="download-stats">
        <div className="download-stat-card">
          <span className="download-stat-value">{stats.total}</span>
          <span className="download-stat-label">Total Cover Letters</span>
        </div>
        <div className="download-stat-card">
          <span className="download-stat-value">{stats.thisMonth}</span>
          <span className="download-stat-label">Created This Month</span>
        </div>
        <div className="download-stat-card">
          <span className="download-stat-value">{stats.recentlyUpdated}</span>
          <span className="download-stat-label">Recently Updated</span>
        </div>
      </div>

      <div className="resume-toolbar">
        <CoverLetterSearch value={search} onChange={setSearch} />
        <CoverLetterFilters sort={sort} onSortChange={setSort} />
      </div>

      {error && (
        <div className="dashboard-empty">
          <p className="dashboard-empty-title">{error}</p>
          <button className="btn btn-primary" onClick={loadCoverLetters}>Try Again</button>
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
        <CoverLetterEmptyState onCreateNew={handleCreate} />
      )}

      {!error && !loading && filtered.length > 0 && (
        <CoverLetterGrid
          coverLetters={filtered}
          onEdit={handleEdit}
          onDuplicate={handleDuplicate}
          onDelete={(id) => {
            const found = coverLetters.find((c) => c.id === id);
            setDeleteTarget(found || null);
          }}
          onDownload={handleDownload}
        />
      )}

      <DeleteCoverLetterDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget.id)}
        title={deleteTarget?.title}
      />
    </AppPageShell>
  );
};

export default CoverLetters;
