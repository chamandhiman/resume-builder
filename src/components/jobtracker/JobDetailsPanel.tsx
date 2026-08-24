import React, { useEffect, useState } from 'react';
import { ExternalLink, FileText, Mail } from 'lucide-react';
import { JobApplication } from '../../types';
import { useResume } from '../../hooks/useResume';
import { useAuth } from '../../hooks/useAuth';
import { cloudResumeService } from '../../services/cloudResumeService';
import { cloudCoverLetterService } from '../../services/cloudCoverLetterService';

interface Props {
  job: JobApplication | null;
  onNavigate: (page: 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'editor' | 'job-tracker') => void;
  onClose: () => void;
}

const JobDetailsPanel: React.FC<Props> = ({ job, onNavigate, onClose }) => {
  if (!job) return null;
  const { isAuthenticated, user } = useAuth();
  const { replaceResume } = useResume();
  const [resumeExists, setResumeExists] = useState(false);
  const [coverLetterExists, setCoverLetterExists] = useState(false);

  React.useEffect(() => {
    const checkLinked = async () => {
      try {
        if (job.resumeId) {
          if (isAuthenticated && user) {
            const data = await cloudResumeService.getCloudResume(user.uid, job.resumeId);
            setResumeExists(!!data);
          } else {
            const local = JSON.parse(localStorage.getItem('loveable_resume_data') || '{}');
            setResumeExists(local.id === job.resumeId);
          }
        }
        if (job.coverLetterId) {
          if (isAuthenticated && user) {
            const data = await cloudCoverLetterService.getCloudCoverLetter(user.uid, job.coverLetterId);
            setCoverLetterExists(!!data);
          } else {
            const all = JSON.parse(localStorage.getItem('loveable_cover_letters') || '[]');
            setCoverLetterExists(all.some((c: any) => c.id === job.coverLetterId));
          }
        }
      } catch {
        // ignore
      }
    };
    checkLinked();
  }, [job.resumeId, job.coverLetterId, isAuthenticated, user]);

  const formatDate = (iso?: string) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString();
  };

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560, width: '95%' }}>
        <h3 className="auth-title">{job.jobTitle}</h3>
        <p className="auth-subtitle">{job.companyName}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
          <div><strong>Location:</strong> {job.location || '—'}</div>
          <div><strong>Employment Type:</strong> {job.employmentType || '—'}</div>
          <div><strong>Salary:</strong> {job.salary || '—'}</div>
          <div><strong>Job URL:</strong> {job.jobUrl ? <a href={job.jobUrl} target="_blank" rel="noreferrer">Link</a> : '—'}</div>
          <div><strong>Status:</strong> {job.status}</div>
          <div><strong>Applied Date:</strong> {formatDate(job.appliedDate)}</div>
          <div><strong>Interview Date:</strong> {formatDate(job.interviewDate)}</div>
          <div><strong>Follow-up Date:</strong> {formatDate(job.followUpDate)}</div>
          <div><strong>Contact:</strong> {job.contactName} {job.contactEmail ? `(${job.contactEmail})` : ''}</div>
          <div><strong>Notes:</strong> {job.notes || '—'}</div>
          <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {job.resumeId && (
              resumeExists ? (
                <button className="btn btn-outline" onClick={() => onNavigate('editor')}>Open Resume</button>
              ) : (
                <span className="job-status-badge job-status-rejected">Document no longer exists</span>
              )
            )}
            {job.coverLetterId && (
              coverLetterExists ? (
                <button className="btn btn-outline" onClick={() => onNavigate('cover-letters')}>Open Cover Letter</button>
              ) : (
                <span className="job-status-badge job-status-rejected">Document no longer exists</span>
              )
            )}
          </div>
        </div>
        <div className="modal-actions" style={{ marginTop: 16 }}>
          <button className="btn btn-outline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default JobDetailsPanel;
