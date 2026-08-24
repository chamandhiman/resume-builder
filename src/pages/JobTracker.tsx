import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { JobApplication } from '../types';
import { jobTrackerStorage } from '../services/jobTrackerStorage';
import { cloudJobTrackerService } from '../services/cloudJobTrackerService';
import { activityService } from '../services/activityService';
import { generateId } from '../types';
import Header from '../components/layout/Header';
import Drawer from '../components/layout/Drawer';
import AppPageShell from '../components/layout/AppPageShell';
import JobTrackerStats from '../components/jobtracker/JobTrackerStats';
import JobSearch from '../components/jobtracker/JobSearch';
import JobFilters, { JobStatus } from '../components/jobtracker/JobFilters';
import JobList from '../components/jobtracker/JobList';
import JobEmptyState from '../components/jobtracker/JobEmptyState';
import AddJobModal from '../components/jobtracker/AddJobModal';
import EditJobModal from '../components/jobtracker/EditJobModal';
import DeleteJobDialog from '../components/jobtracker/DeleteJobDialog';
import JobDetailsPanel from '../components/jobtracker/JobDetailsPanel';
import FollowUpSection from '../components/jobtracker/FollowUpSection';

interface Props {
  onNavigate: (page: 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'editor' | 'job-tracker') => void;
}

const JobTracker: React.FC<Props> = ({ onNavigate }) => {
  const { isAuthenticated, user } = useAuth();
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | JobStatus>('all');
  const [employmentFilter, setEmploymentFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [addOpen, setAddOpen] = useState(false);
  const [editJob, setEditJob] = useState<JobApplication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JobApplication | null>(null);
  const [detailsJob, setDetailsJob] = useState<JobApplication | null>(null);
  const [revision, setRevision] = useState(0);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (isAuthenticated && user) {
        const cloudJobs = await cloudJobTrackerService.getCloudJobs(user.uid);
        setJobs(cloudJobs);
      } else {
        setJobs(jobTrackerStorage.getAll());
      }
    } catch {
      setError('Unable to load job applications.');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs, revision]);

  const filtered = useMemo(() => {
    let result = jobs;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (j) =>
          j.companyName.toLowerCase().includes(q) ||
          j.jobTitle.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          (j.contactName && j.contactName.toLowerCase().includes(q)) ||
          j.status.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') {
      result = result.filter((j) => j.status === statusFilter);
    }
    if (employmentFilter !== 'all') {
      result = result.filter((j) => j.employmentType === employmentFilter);
    }
    result = [...result].sort((a, b) => {
      if (sort === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sort === 'name-asc') return a.companyName.localeCompare(b.companyName);
      if (sort === 'follow-up') {
        const aDate = a.followUpDate ? new Date(a.followUpDate).getTime() : Infinity;
        const bDate = b.followUpDate ? new Date(b.followUpDate).getTime() : Infinity;
        return aDate - bDate;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    return result;
  }, [jobs, search, statusFilter, employmentFilter, sort]);

  const stats = useMemo(() => {
    const total = jobs.length;
    const applied = jobs.filter((j) => j.status === 'applied').length;
    const interviews = jobs.filter((j) => j.status === 'interview').length;
    const offers = jobs.filter((j) => j.status === 'offer').length;
    return { total, applied, interviews, offers };
  }, [jobs]);

  const handleSave = useCallback(async (job: JobApplication) => {
    try {
      if (isAuthenticated && user) {
        await cloudJobTrackerService.saveCloudJob(user.uid, job);
      } else {
        jobTrackerStorage.save(job);
      }
      activityService.add({ type: editJob ? 'job_updated' : 'job_created', label: editJob ? 'Job updated' : 'Job created', description: `${job.companyName} - ${job.jobTitle}` });
      setRevision((r) => r + 1);
    } catch {
      // ignore
    }
  }, [isAuthenticated, user, editJob]);

  const handleDelete = useCallback(async (id: string) => {
    try {
      if (isAuthenticated && user) {
        await cloudJobTrackerService.deleteCloudJob(user.uid, id);
      } else {
        jobTrackerStorage.delete(id);
      }
      const job = jobs.find((j) => j.id === id);
      activityService.add({ type: 'job_deleted', label: 'Job deleted', description: job ? `${job.companyName} - ${job.jobTitle}` : '' });
      setDeleteTarget(null);
      setRevision((r) => r + 1);
    } catch {
      // ignore
    }
  }, [isAuthenticated, user, jobs]);

  const handleDuplicate = useCallback(async (job: JobApplication) => {
    const now = new Date().toISOString();
    const duplicate: JobApplication = {
      ...job,
      id: generateId('job'),
      jobTitle: `${job.jobTitle} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    try {
      if (isAuthenticated && user) {
        await cloudJobTrackerService.createCloudJob(user.uid, duplicate);
      } else {
        jobTrackerStorage.save(duplicate);
      }
      activityService.add({ type: 'job_duplicated', label: 'Job duplicated', description: `${job.companyName} - ${job.jobTitle}` });
      setRevision((r) => r + 1);
    } catch {
      // ignore
    }
  }, [isAuthenticated, user]);

  const handleStatusChange = useCallback(async (job: JobApplication, status: JobApplication['status']) => {
    const updated = { ...job, status, updatedAt: new Date().toISOString() };
    try {
      if (isAuthenticated && user) {
        await cloudJobTrackerService.saveCloudJob(user.uid, updated);
      } else {
        jobTrackerStorage.save(updated);
      }
      activityService.add({ type: 'job_status_changed', label: 'Job status changed', description: `${job.companyName} - ${status}` });
      setRevision((r) => r + 1);
    } catch {
      // ignore
    }
  }, [isAuthenticated, user]);

  return (
    <AppPageShell>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="dashboard-title">Job Tracker</h1>
          <p className="dashboard-subtitle">Track your applications and stay organized throughout your job search.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setAddOpen(true)}>+ Add Job</button>
      </div>

      <JobTrackerStats {...stats} />

      <FollowUpSection jobs={jobs} onViewJob={setDetailsJob} />

      <div className="resume-toolbar">
        <JobSearch value={search} onChange={setSearch} />
        <JobFilters
          status={statusFilter}
          onStatusChange={setStatusFilter}
          employmentType={employmentFilter}
          onEmploymentTypeChange={setEmploymentFilter}
          sort={sort}
          onSortChange={setSort}
        />
      </div>

      {error && (
        <div className="dashboard-empty">
          <p className="dashboard-empty-title">{error}</p>
          <button className="btn btn-primary" onClick={loadJobs}>Try Again</button>
        </div>
      )}

      {!error && loading && (
        <div className="job-list">
          {[1, 2, 3].map((i) => (
            <div key={i} className="job-card job-card-skeleton">
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-meta" />
            </div>
          ))}
        </div>
      )}

      {!error && !loading && filtered.length === 0 && (
        <JobEmptyState onCreateNew={() => setAddOpen(true)} />
      )}

      {!error && !loading && filtered.length > 0 && (
        <JobList
          jobs={filtered}
          onOpen={setDetailsJob}
          onEdit={setEditJob}
          onDuplicate={handleDuplicate}
          onDelete={(id) => {
            const found = jobs.find((j) => j.id === id);
            setDeleteTarget(found || null);
          }}
        />
      )}

      <AddJobModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={handleSave}
        initialData={null}
      />

      <EditJobModal
        open={!!editJob}
        onClose={() => setEditJob(null)}
        onSave={handleSave}
        job={editJob}
      />

      <DeleteJobDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget.id)}
        title={deleteTarget ? `${deleteTarget.companyName} - ${deleteTarget.jobTitle}` : undefined}
      />

      <JobDetailsPanel
        job={detailsJob}
        onNavigate={onNavigate}
        onClose={() => setDetailsJob(null)}
      />
    </AppPageShell>
  );
};

export default JobTracker;
