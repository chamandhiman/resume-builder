import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { cloudResumeService } from '../services/cloudResumeService';
import { resumeStorage } from '../services/resumeStorage';
import { activityService } from '../services/activityService';
import { downloadHistoryService } from '../services/downloadHistoryService';
import { coverLetterStorage } from '../services/coverLetterStorage';
import { cloudCoverLetterService } from '../services/cloudCoverLetterService';
import { jobTrackerStorage } from '../services/jobTrackerStorage';
import { cloudJobTrackerService } from '../services/cloudJobTrackerService';
import { exportService } from '../services/exportService';
import { ResumeData } from '../types';
import DashboardStats from '../components/dashboard/DashboardStats';
import RecentResumes from '../components/dashboard/RecentResumes';
import QuickActions from '../components/dashboard/QuickActions';
import EmptyResumeState from '../components/dashboard/EmptyResumeState';
import DashboardHero from '../components/dashboard/DashboardHero';
import { generateId } from '../types';

interface DashboardProps {
  onCreateNew: () => void;
  onImport: () => void;
  onEditResume: (resume: ResumeData) => void;
  onBrowseTemplates: () => void;
  onCreateCoverLetter: () => void;
  onCreateJob: () => void;
  onViewAllResumes?: () => void;
  onRequireAuth?: () => void;
}

type ResumeMeta = {
  id: string;
  title: string;
  templateId: string;
  updatedAt: string;
};

const Dashboard: React.FC<DashboardProps> = ({ onCreateNew, onImport, onEditResume, onBrowseTemplates, onCreateCoverLetter, onCreateJob, onViewAllResumes, onRequireAuth }) => {
  const { isAuthenticated, user } = useAuth();
  const [cloudResumes, setCloudResumes] = useState<ResumeMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const [coverLetters, setCoverLetters] = useState<Array<{ id: string; title: string; updatedAt: string }>>([]);
  const [jobs, setJobs] = useState<Array<{ id: string; companyName: string; jobTitle: string; updatedAt: string }>>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [toastError, setToastError] = useState(false);

  const localResume = resumeStorage.load();
  const localList = resumeStorage.getList();

  const showToast = useCallback((message: string, error = false) => {
    setToastError(error);
    setToast(message);
    setTimeout(() => {
      setToast(null);
      setToastError(false);
    }, 2500);
  }, []);

  const loadCloudResumes = useCallback(async () => {
    if (!isAuthenticated || !user) return;
    setLoading(true);
    try {
      const metas = await cloudResumeService.getCloudResumes(user.uid);
      setCloudResumes(metas.map((m: { id: string; title: string; templateId: string; updatedAt: string }) => ({ id: m.id, title: m.title, templateId: m.templateId, updatedAt: m.updatedAt })));
    } catch {
      setCloudResumes([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const loadCoverLetters = useCallback(async () => {
    try {
      if (isAuthenticated && user) {
        const cloudLetters = await cloudCoverLetterService.getCloudCoverLetters(user.uid);
        setCoverLetters(cloudLetters.map((c) => ({ id: c.id, title: c.title, updatedAt: c.updatedAt || c.createdAt })));
      } else {
        setCoverLetters(coverLetterStorage.list().map((c) => ({ ...c, updatedAt: new Date(c.updatedAt).toISOString() })));
      }
    } catch {
      setCoverLetters([]);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadCloudResumes();
  }, [loadCloudResumes]);

  useEffect(() => {
    loadCoverLetters();
  }, [loadCoverLetters]);

  const loadJobs = useCallback(async () => {
    try {
      if (isAuthenticated && user) {
        const cloudJobs = await cloudJobTrackerService.getCloudJobs(user.uid);
        setJobs(cloudJobs.map((j) => ({ id: j.id, companyName: j.companyName, jobTitle: j.jobTitle, updatedAt: j.updatedAt || j.createdAt })));
      } else {
        setJobs(jobTrackerStorage.list().map((j) => ({ ...j, updatedAt: new Date(j.updatedAt).toISOString() })));
      }
    } catch {
      setJobs([]);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const allResumes: ResumeMeta[] = useMemo(() => {
    const local = localList.map((r: { id: string; name?: string; title?: string; templateId?: string; updatedAt: number }) => ({ id: r.id, title: r.name || r.title || 'Untitled', templateId: r.templateId || 'neon-pro', updatedAt: new Date(r.updatedAt).toISOString() }));
    const combined = [...cloudResumes, ...local];
    const seen = new Set<string>();
    return combined.filter((r) => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [cloudResumes, localList, localResume.templateId]);

  const stats = useMemo(() => {
    const totalResumes = allResumes.length;
    const downloads = downloadHistoryService.list();
    const totalDownloads = downloads.length;
    const uniqueTemplates = new Set(allResumes.map((r) => r.templateId)).size;
    const lastActive = allResumes.length ? new Date(allResumes[0].updatedAt).toISOString() : new Date().toISOString();
    const lastActiveFormatted = formatRelativeTime(lastActive);
    return { totalResumes, totalDownloads, templatesUsed: uniqueTemplates, lastActive: lastActiveFormatted, totalCoverLetters: coverLetters.length, totalJobs: jobs.length };
  }, [allResumes, coverLetters, jobs]);

  const handleCreateNew = useCallback(() => {
    activityService.add({ type: 'resume_created', label: 'Resume created', description: localResume.personalInfo?.fullName ? `${localResume.personalInfo.fullName} Resume` : 'New Resume' });
    onCreateNew();
  }, [onCreateNew, localResume]);

  const loadResumeData = useCallback(async (meta: ResumeMeta): Promise<ResumeData> => {
    if (isAuthenticated && user) {
      const cloudData = await cloudResumeService.getCloudResume(user.uid, meta.id);
      if (cloudData) {
        return cloudData;
      }
    }
    const localData = resumeStorage.loadById(meta.id);
    if (localData) {
      return localData;
    }
    const safeTitle = (meta.title || 'Untitled Resume').replace(/<[^>]*>/g, '').trim() || 'Untitled Resume';
    return {
      ...localResume,
      id: meta.id,
      personalInfo: { ...localResume.personalInfo, fullName: safeTitle, jobTitle: safeTitle },
      updatedAt: meta.updatedAt,
    };
  }, [isAuthenticated, user, localResume]);

  const handleEdit = useCallback(async (id: string) => {
    const found = allResumes.find((r) => r.id === id);
    if (!found) return;
    const safeTitle = found.title.replace(/<[^>]*>/g, '').trim() || 'Untitled Resume';
    activityService.add({ type: 'resume_updated', label: 'Resume opened', description: safeTitle });
    const data = await loadResumeData(found);
    onEditResume(data);
  }, [allResumes, onEditResume, loadResumeData]);

  const handleDuplicate = useCallback(async (id: string) => {
    const found = allResumes.find((r) => r.id === id);
    if (!found || duplicatingId) return;
    setDuplicatingId(id);
    try {
      const safeTitle = found.title.replace(/<[^>]*>/g, '').trim() || 'Untitled Resume';
      const source = await loadResumeData(found);
      const newId = generateId('resume');
      const now = new Date().toISOString();
      const duplicated: ResumeData = {
        ...JSON.parse(JSON.stringify(source)),
        id: newId,
        personalInfo: {
          ...source.personalInfo,
          fullName: `${safeTitle} (Copy)`,
          jobTitle: `${safeTitle} (Copy)`,
        },
        updatedAt: now,
        createdAt: source.createdAt || now,
      };
      if (isAuthenticated && user) {
        await cloudResumeService.createCloudResume(user.uid, duplicated);
      } else {
        resumeStorage.save(duplicated);
      }
      setCloudResumes((prev) => [{ id: duplicated.id, title: duplicated.personalInfo.fullName, templateId: duplicated.templateId, updatedAt: now }, ...prev]);
      activityService.add({ type: 'resume_created', label: 'Resume duplicated', description: `${safeTitle} (Copy)` });
      showToast('Resume copied');
    } catch {
      showToast('Could not duplicate resume. Please try again.', true);
    } finally {
      setDuplicatingId(null);
    }
  }, [allResumes, isAuthenticated, user, loadResumeData, showToast, duplicatingId]);

  const handleDelete = useCallback(async (id: string) => {
    const found = allResumes.find((r) => r.id === id);
    if (!found) return;
    const safeTitle = found.title.replace(/<[^>]*>/g, '').trim() || 'Untitled Resume';
    try {
      if (isAuthenticated && user) {
        await cloudResumeService.deleteCloudResume(user.uid, id);
      } else {
        resumeStorage.delete(id);
      }
      setCloudResumes((prev) => prev.filter((r) => r.id !== id));
      activityService.add({ type: 'resume_deleted', label: 'Resume deleted', description: safeTitle });
      showToast('Resume deleted');
    } catch {
      showToast("Couldn't delete resume. Please try again.", true);
    }
  }, [allResumes, isAuthenticated, user, showToast]);

  const handleDownload = useCallback(async (id: string) => {
    const found = allResumes.find((r) => r.id === id);
    if (!found || downloadingId) return;
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    setDownloadingId(id);
    try {
      const data = await loadResumeData(found);
      const safeName = (data.personalInfo.fullName || found.title || 'resume').replace(/<[^>]*>/g, '').trim() || 'resume';
      await exportService.export('docx', data, null, safeName);
      downloadHistoryService.add({ resumeId: found.id, resumeTitle: safeName, templateId: found.templateId, format: 'docx', documentType: 'resume' });
      activityService.add({ type: 'resume_downloaded', label: 'Resume downloaded', description: safeName });
      showToast('Download ready');
    } catch {
      showToast('Could not download resume. Please try again.', true);
    } finally {
      setDownloadingId(null);
    }
  }, [allResumes, loadResumeData, showToast, downloadingId, isAuthenticated, onRequireAuth]);

  const handleImport = useCallback(() => {
    activityService.add({ type: 'resume_imported', label: 'Resume imported', description: 'Imported resume file' });
    onImport();
  }, [onImport]);

  return (
    <div className="dashboard">
      <DashboardHero onCreateNew={handleCreateNew} />

      <DashboardStats stats={stats} />

      <div className="dashboard-grid">
        <div className="dashboard-main">
          {allResumes.length === 0 ? (
            <EmptyResumeState onCreateNew={handleCreateNew} onImport={handleImport} />
          ) : (
            <RecentResumes
              resumes={allResumes}
              onEdit={handleEdit}
              onDuplicate={handleDuplicate}
              onDownload={handleDownload}
              onDelete={handleDelete}
              onCreateNew={handleCreateNew}
              onImport={handleImport}
              onViewAll={onViewAllResumes}
            />
          )}
        </div>
        <div className="dashboard-side">
          <QuickActions onCreateNew={handleCreateNew} onImport={handleImport} onBrowseTemplates={onBrowseTemplates} onCreateCoverLetter={onCreateCoverLetter} onCreateJob={onCreateJob} />
        </div>
      </div>

      {toast && <div className={`dashboard-toast${toastError ? ' dashboard-toast-error' : ''}`}>{toast}</div>}
    </div>
  );
};

function formatRelativeTime(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  return date.toLocaleDateString();
}

export default Dashboard;
