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
import DashboardHero from '../components/dashboard/DashboardHero';
import { Search, Bell, Plus } from 'lucide-react';
import { generateId } from '../types';

interface DashboardProps {
  onCreateNew: () => void;
  onImport: () => void;
  onEditResume: (resume: ResumeData) => void;
  onBrowseTemplates: () => void;
  onCreateCoverLetter: () => void;
  onCreateJob: () => void;
  onViewDownloads: () => void;
  onViewAllResumes?: () => void;
  onRequireAuth?: () => void;
}

type ResumeMeta = {
  id: string;
  title: string;
  templateId: string;
  updatedAt: string;
};

const Dashboard: React.FC<DashboardProps> = ({ onCreateNew, onImport, onEditResume, onBrowseTemplates, onCreateCoverLetter, onCreateJob, onViewDownloads, onViewAllResumes, onRequireAuth }) => {
  const { isAuthenticated, user } = useAuth();
  const [cloudResumes, setCloudResumes] = useState<ResumeMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const [coverLetters, setCoverLetters] = useState<Array<{ id: string; title: string; updatedAt: string }>>([]);
  const [jobs, setJobs] = useState<Array<{ id: string; companyName: string; jobTitle: string; updatedAt: string }>>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [toastError, setToastError] = useState(false);
  const [deleteCount, setDeleteCount] = useState(0);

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
  }, [cloudResumes, localList, localResume.templateId, deleteCount]);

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

  const handleEdit = useCallback(async (id: string) => {
    const found = allResumes.find((r) => r.id === id);
    if (!found) return;
    const safeTitle = found.title.replace(/<[^>]*>/g, '').trim() || 'Untitled Resume';
    activityService.add({ type: 'resume_updated', label: 'Resume opened', description: safeTitle });
    let data: ResumeData | null = null;
    let cloudError = false;
    if (isAuthenticated && user) {
      try {
        data = await cloudResumeService.getCloudResume(user.uid, id);
      } catch {
        cloudError = true;
      }
    }
    if (!data) {
      const localData = resumeStorage.loadById(id);
      if (localData) {
        data = localData;
      } else {
        data = {
          ...localResume,
          id: found.id,
          personalInfo: { ...localResume.personalInfo, fullName: safeTitle, jobTitle: safeTitle },
          updatedAt: found.updatedAt,
        };
      }
    }
    onEditResume(data);
  }, [allResumes, onEditResume, localResume, isAuthenticated, user]);

  const handleDelete = useCallback(async (id: string) => {
    const found = allResumes.find((r) => r.id === id);
    if (!found) return;
    const safeTitle = found.title.replace(/<[^>]*>/g, '').trim() || 'Untitled Resume';
    let cloudError = false;
    if (isAuthenticated && user) {
      try {
        await cloudResumeService.deleteCloudResume(user.uid, id);
      } catch {
        cloudError = true;
      }
    }
    resumeStorage.delete(id);
    setCloudResumes((prev) => prev.filter((r) => r.id !== id));
    setDeleteCount((c) => c + 1);
    activityService.add({ type: 'resume_deleted', label: 'Resume deleted', description: safeTitle });
    showToast(cloudError ? 'Deleted locally. Cloud sync will retry when available.' : 'Resume deleted');
  }, [allResumes, isAuthenticated, user, showToast]);

  const handleDuplicate = useCallback(async (id: string) => {
    const found = allResumes.find((r) => r.id === id);
    if (!found) return;
    const safeTitle = found.title.replace(/<[^>]*>/g, '').trim() || 'Untitled Resume';
    let source: ResumeData | null = null;
    let cloudError = false;
    if (isAuthenticated && user) {
      try {
        source = await cloudResumeService.getCloudResume(user.uid, id);
      } catch {
        cloudError = true;
      }
    }
    if (!source) {
      source = resumeStorage.loadById(id);
    }
    if (!source) {
      showToast('Resume data could not be loaded for duplication.', true);
      return;
    }
    const newId = `${source.id}-copy-${Date.now()}`;
    const copy: ResumeData = {
      ...source,
      id: newId,
      personalInfo: { ...source.personalInfo, fullName: `${safeTitle} (Copy)` },
      updatedAt: new Date().toISOString(),
    };
    resumeStorage.save(copy);
    if (isAuthenticated && user) {
      try {
        await cloudResumeService.createCloudResume(user.uid, copy);
      } catch {
        cloudError = true;
      }
    }
    setCloudResumes((prev) => [{ id: copy.id, title: copy.personalInfo.fullName, templateId: copy.templateId, updatedAt: copy.updatedAt }, ...prev]);
    setDeleteCount((c) => c + 1);
    activityService.add({ type: 'resume_created', label: 'Resume duplicated', description: safeTitle });
    showToast(cloudError ? 'Copied locally. Cloud sync will retry when available.' : 'Resume copied');
  }, [allResumes, isAuthenticated, user, showToast]);

  const handleImport = useCallback(() => {
    activityService.add({ type: 'resume_imported', label: 'Resume imported', description: 'Imported resume file' });
    onImport();
  }, [onImport]);

  return (
    <div className="dashboard">
      <div className="dashboard-top-bar">
        <div className="dashboard-top-bar-left">
          <h1 className="dashboard-top-bar-title">Dashboard</h1>
       <div className="visible-mobile"><button className="btn btn-primary dashboard-create-btn" onClick={handleCreateNew}>
            <Plus size={16} />
            Create New
          </button></div> 
        </div>
        {/* <div className="dashboard-top-bar-right">
          <div className="dashboard-search">
            <Search size={16} />
            <input type="text" placeholder="Search resumes..." aria-label="Search resumes" />
          </div>
          <button className="dashboard-notifications-btn" aria-label="Notifications">
            <Bell size={18} />
            <span className="dashboard-notification-badge">3</span>
          </button>
          <button className="btn btn-primary dashboard-create-btn" onClick={handleCreateNew}>
            <Plus size={16} />
            Create New
          </button>
        </div> */}
      </div>

      <DashboardHero onCreateNew={handleCreateNew} onBrowseTemplates={onBrowseTemplates} />

      <DashboardStats stats={stats} />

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
